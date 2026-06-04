import React, { useState, useEffect, useRef } from 'react';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { jwtDecode } from "jwt-decode";
import { Toast } from "primereact/toast";
import { Ripple } from "primereact/ripple";
import { SendCandidateLogin, CandidateLoginSentOtp } from "../services/auth/authService";
import { useQuery } from '../hooks/useQuery';
import { maskEmail } from "../utils/commonUtils";
import { CaptchaForm } from '../components/Login/CaptchaForm';
import { useNavigate } from "react-router-dom";
import "./css/login.css";
import { InputText } from 'primereact/inputtext';
import OtpTextForm from '../components/Login/OtpTextForm';

export default function CandidateLogin() {
  const [isReset, setIsReset] = useState(false);
  return (
    <>
      <div className="login-container d-flex justify-content-center align-items-center">
        <div className="row justify-content-center">
          <div className="col">

            <div className="login-box shadow-lg">
              <LoginForm onSwitch={() => setIsReset(true)} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const LoginForm = ({ onSwitch }) => {
  const [userName, setUserName] = useState('');
  const [email, setUserEmail] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [showOtpGroup, setShowOtpGroup] = useState(false);
  const RESEND_INTERVAL = 60;//1 minute
  const EXPIRY_INTERVAL = 10 * 60; // 10 minutes;
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSentTime, setOtpSentTime] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [expiryTimer, setExpiryTimer] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCaptcha, setShowCaptcha] = useState(true);
  const query = useQuery();
  const toast = useRef(null);
  const navigate = useNavigate();
  const captcharef = useRef();
  const msg = 'Access denied. Missing or invalid token.';
  useEffect(() => {
    const token = query.get("accessToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const tokenExpiry = decoded.exp;
        const currentTime = Date.now() / 1000;
        if (tokenExpiry && tokenExpiry < currentTime) {
          navigate(`/accessDenied?test=Token has expired.`);
          return;
        }
        if (decoded.name) {
          setResetToken(token);
          setUserName(decoded.name);
          setUserEmail(decoded.email);
          setIsTokenValid(true);
        } else {
          navigate(`/accessDenied?test=${msg}`);
        }
      } catch (err) {
        navigate(`/accessDenied?test=${msg}`);
      }
    }
    else {
      navigate(`/accessDenied?test=${msg}`);
    }
  }, []);

  const handleFormChange = (captcha) => {
    setFormData(prev => ({ ...prev, ...captcha }));
  };


  const [formData, setFormData] = useState({
    Email: "",
    DNTCaptchaInputText: "",
    DNTCaptchaText: "",
    DNTCaptchaToken: "",
    Token: "",
  });
  const [errors, setErrors] = useState({});
  const mail = { Email: inputEmail.trim() }
  const token = { Token: resetToken }
  useEffect(() => {
    if (!otpSentTime) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - otpSentTime) / 1000);
      const newResend = Math.max(0, RESEND_INTERVAL - elapsed);
      const newExpiry = Math.max(0, EXPIRY_INTERVAL - elapsed);
      setResendTimer(newResend);
      setExpiryTimer(newExpiry);
      if (newResend === 0 && newExpiry === 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [otpSentTime]);

  if (!isTokenValid) {
    return null;
  }
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!inputEmail.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }
    if (!validateEmail(inputEmail)) {
      setErrors({ email: 'Invalid email format' });
      return;
    }
    if (inputEmail.trim() !== email) {
      setErrors({ email: 'Email does not match registered email' });
      return;
    }
    if (formData.DNTCaptchaInputText === "") {
      toast.current?.show({
        severity: 'warn',
        summary: 'Captcha Required',
        detail: 'Please complete the captcha'
      });
      setShowCaptcha(true);
      setShowOtpGroup(false);
      //captcharef.current.refreshCaptcha();
      return;
    }
    if (formData.DNTCaptchaInputText.length > 6) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Captcha Wrong',
        detail: 'Please enter correct captcha.'
      });
      setShowCaptcha(true);
      setShowOtpGroup(false);
      //captcharef.current.refreshCaptcha();
      return;
    }
    if (resendTimer > 0) return;
    const updatedForm = { ...formData, ...mail, ...token }
    handleFormChange(updatedForm);
    try {
      setIsLoading(true);
      const { isSuccess, errorMessages } = await CandidateLoginSentOtp(updatedForm);
      if (!(errorMessages == null || errorMessages === "")) {
        setShowOtpGroup(false);
        captcharef.current?.loadCaptcha({ ...mail,...token });
        toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!', detail: errorMessages });
      }
      else if (isSuccess) {
        setShowOtpGroup(true);
        setOtpSentTime(Date.now());
        setResendTimer(RESEND_INTERVAL);
        setExpiryTimer(EXPIRY_INTERVAL);
      }
    } catch (error) {
      setShowOtpGroup(false);
      captcharef.current?.loadCaptcha({ ...mail,...token });
      toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!' });
    } finally {
      //captcharef.current.refreshCaptcha();
      setIsLoading(false);
      setError("");
    }
  };

  const handleCandidateLogin = async (otpValue) => {
    setIsSubmitting(true);
    if (expiryTimer === 0) {
      if (captcharef == null || captcharef === 'undefined') {
        captcharef.current?.loadCaptcha({...mail,...token });
      }
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'OTP expired. Please resend.' });
      setIsSubmitting(false);
      return;
    }
    try {
      const { isSuccess, result, errorMessages } = await SendCandidateLogin(resetToken, otpValue);
      if (!(errorMessages == null || errorMessages === "")) {
        toast.current?.show({ severity: 'error', summary: 'Failed to login!', detail: errorMessages });
      }
      else if (isSuccess && result && typeof result.accessToken === "string") {
        navigate(`/login?accessToken=${result.accessToken}`);
      }
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to login!' });
    } finally {
      setIsSubmitting(false);
      setIsLoading(false);
      setError("");
    }
  };
  const handleResend = () => {
    setShowOtpGroup(false);
    setShowCaptcha(true);
    setIsSubmitting(false);
    captcharef.current?.loadCaptcha({ ...mail,...token });
  };
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setInputEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: '' }));
    }
  };

  const handleEmailBlur = () => {
    if (!inputEmail.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }
    if (!validateEmail(inputEmail)) {
      setErrors({ email: 'Invalid email format' });
      return;
    }
    if (inputEmail.trim() !== email) {
      setErrors({ email: 'Email does not match registered email' });
      return;
    }
    setErrors({});
    captcharef.current?.loadCaptcha({...mail,...token });
  };

  return (
    <>
      <div className="d-flex flex-column justify-content-center align-items-center py-4 px-3 px-lg-5">
        <Toast ref={toast} />
        {!showOtpGroup && (
          <div className='loginGroup'>
            <div className='text-center'>
              <img
                src={process.env.PUBLIC_URL + '/assets/img/candiLogin.svg'}
                alt="Auth Illustration"
                className="img-fluid"
              />
            </div>
            <h5 className="mt-3 mb-4 text-center">Welcome {userName}</h5>
            <div className='row'>
              <div className="col-md-12 col-sm-12 pb-3">
                <div className="d-flex flex-column">
                  <label className="form-label mb-1">OTP will send to {maskEmail(email)}</label>
                  <InputText
                    placeholder="Enter your email"
                    name='username'
                    value={inputEmail}
                    className="p-inputtext-lg"
                    onChange={handleEmailChange}
                    onBlur={handleEmailBlur}
                    autoComplete="off" />
                  {errors.email && <Message severity="error" text={errors.email} />}
                </div>
              </div>

              <div className="col-md-12 col-sm-12 pb-3">
                {/* <label className="form-label mb-1">Captcha Code</label> */}
                <CaptchaForm ref={captcharef} onCaptchaChange={handleFormChange} formFields={{}} />
              </div>
              <div className="col-md-12">
                <div className="d-flex justify-content-end align-items-end">
                  <Button
                    className="btn btn-dark rounded-5 px-4"
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isLoading || resendTimer > 0}>Send OTP </Button>
                </div>
              </div>
            </div>
          </div>
        )}
        {showOtpGroup && (
          <div className='otpGroup'>
            <h5 className="mt-3 mb-4 text-center">Enter OTP</h5>
            <OtpTextForm expiryTimer={expiryTimer} reciever={email} isSubmitting={isSubmitting} onSubmit={handleCandidateLogin} onResendOtp={handleResend} disabled={isSubmitting} isLoading={isLoading} resendTimer={resendTimer} toast={toast} />
            <div className="d-flex justify-content-end controlBox mt-2">
              <div
                className="p-ripple"
                style={{
                  color: '#0defd',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  display: 'inline-block',
                  padding: '4px 8px'
                }}
              >
                <Ripple />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}