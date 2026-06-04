import React, { useEffect, useRef, useState } from "react";
import forge from "node-forge";


import { OtpForm } from "./OtpForm";
import { getPublicEncryptionKey, sendResetPasswordLink, sendResetPasswordOtp } from "../../services/auth/authService";
import { formatTime } from "../../utils/commonUtils";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Ripple } from "primereact/ripple";
import { CaptchaForm } from "./CaptchaForm";
const RESEND_INTERVAL = 60;//1 minute
const EXPIRY_INTERVAL = 10 * 60; // 10 minutes;
const ForgotPassword = ({goToLogin}) => {
  const [email, setEmail] = useState("");
  const [encryptedEmail, setEncryptedEmail] = useState("");
  const [formData, setFormData] = useState({
    Email: "",
    DNTCaptchaInputText:  "",
    DNTCaptchaText:  "",
    DNTCaptchaToken:  "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [otpSentTime, setOtpSentTime] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [expiryTimer, setExpiryTimer] = useState(0);
  const [showCaptcha, setShowCaptcha] = useState(true);
  const [publicKey, setPublicKey] = useState(null);

  const toast = useRef(null);
  const captcharef = useRef(null);

    useEffect(() => {
      const fetchPublicKey = async () => {
        try {
          setIsLoading(true);
          const key = await getPublicEncryptionKey(); // Assuming this returns an object with a publicKey property
          if (!!key){
            //console.log(key);
            const publicKeyBytes = forge.util.decode64(key);
            const publicKeyObj = forge.pki.publicKeyFromAsn1(
              forge.asn1.fromDer(forge.util.createBuffer(publicKeyBytes))
            );
            setPublicKey(publicKeyObj);
            setIsLoading(false);
          }
          else{
            console.error('Error fetching public key');
          }
        }catch (error) {
          console.error('Error fetching public key:', error);
        }
      };
      fetchPublicKey();
    }, []);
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

  useEffect(() => {
    if (showCaptcha && encryptedEmail) {
      captcharef.current?.loadCaptcha({ email: encryptedEmail });
    }
  }, [showCaptcha, encryptedEmail]);


  const encrypt = (password) => {
    if(!publicKey) throw new Error("Public Key not loaded yet.");
    const encrypted= publicKey.encrypt(password,process.env.REACT_APP_RSA_PADDING);
    return forge.util.encode64(encrypted);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!email.match(/^\S+@\S+\.\S+$/)){
      newErrors.email = 'Invalid email format';
      setError('Invalid email format');
    }
    return Object.keys(newErrors).length === 0;
  };
  const handleChange = (e) => {
    if(!!error)setError('');
    setEmail(e.target.value);
  };

  const handleEmailBlur = async (e) => {
    if(!validateForm())return;
    try {
      const encEmail = encrypt(email);
      setEncryptedEmail(encEmail);
      captcharef.current?.loadCaptcha({ email: encEmail });
    } catch (error) {
      console.error('Encryption error:', error);
    }
  };
  const handleFormChange = (captcha) => {
    setFormData(prev=>({...prev,...captcha}));
  };
  const handleSendResetLink = async (otpValue) => {
    setIsLoading(true);
    if (!validateForm()) return;
    if (expiryTimer === 0) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'OTP expired. Please resend.' });
      return;
    }
    if (!encryptedEmail) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Please re-enter your email.' });
      return;
    }

    try {
      //console.log(window.location.origin);
      const {isSuccess,errorMessages} = await sendResetPasswordLink(encryptedEmail, otpValue);
      //console.log(resp);
      if(!(errorMessages==null || errorMessages==="")){
        toast.current?.show({ severity: 'error', summary: 'Failed to send!', detail: errorMessages });
      }
      else if(isSuccess) {
        console.log("OTP Sent");
        setOtpSentTime(Date.now());
        setResendTimer(RESEND_INTERVAL);
        setExpiryTimer(EXPIRY_INTERVAL);
        toast.current?.show({ severity: 'info', summary: 'OTP Sent', detail: 'An Link to reset your password has been sent to your email.' });
        window.location.href = `logout`;
      }
    }catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to Send!'});
    }finally {
      setIsLoading(false);
      setError("");
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (formData.DNTCaptchaInputText==="") {
      toast.current?.show({
        severity: 'warn',
        summary: 'Captcha Required',
        detail: 'Please complete the captcha'
      });
      setShowCaptcha(true); // Show captcha if not filled
      return;
    }
    if(resendTimer>0) return;
    if (!encryptedEmail) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Please re-enter your email.' });
      return;
    }
    try {
      //console.log(window.location.origin);    
      setIsLoading(true);

      const mail = {Email: encryptedEmail}
      const updatedForm = {...formData,...mail}
      handleFormChange(updatedForm);
      //console.log(formData);
      const {isSuccess,errorMessages} = await sendResetPasswordOtp(updatedForm);
      //console.log(resp);
      if(!(errorMessages==null || errorMessages==="")){
        toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!', detail: errorMessages });
        captcharef.current?.loadCaptcha({ email: encryptedEmail });
      }
      else if(isSuccess) {
        console.log("OTP Sent");
        setOtpSentTime(Date.now());
        setResendTimer(RESEND_INTERVAL);
        setExpiryTimer(EXPIRY_INTERVAL);
        toast.current?.show({ severity: 'info', summary: 'OTP Sent', detail: 'An OTP has been sent to your email.' });
        setShowCaptcha(false);
      }
    }catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!' });
      captcharef.current?.loadCaptcha({ email: encryptedEmail });
    }finally {
      handleFormChange({DNTCaptchaInputText: ""});
      setIsLoading(false);
      setError("");
    }
  };

  return (
    <div className="card border-0 h-100 p-3">
      <Toast ref={toast}/>
      <div className="card-body">
        <p className="fw-semibold my-4">Forgot Password</p>
        <div className="mb-4 text-start controlBox">
          <small htmlFor="exampleFormControlInput" className="d-block">
            Email
          </small>
          <InputText
            type="text"
            className="form-control form-control-sm"
            id="exampleFormControlInput"
            placeholder="Enter Email"
            value={email}
            onChange={handleChange}
            onBlur={handleEmailBlur}
            required
            autoComplete="off"
            invalid = {!!error}
            disabled={isLoading || resendTimer>0}
          />
           {error && <small className="p-error">{error}</small>}

        </div>
        {showCaptcha && <CaptchaForm ref={captcharef} onCaptchaChange={handleFormChange} formFields={{}} />}
        <div className="row justify-content-md-center g-3">
          <div className="col-md-12">
            <Button
              className="btn btn-dark rounded-5 w-100"
              type="button"
              onClick={handleSendOtp}
              disabled={isLoading || resendTimer>0}
            >
             { resendTimer>0 ? `Send OTP in ${formatTime(resendTimer)}`:'Send OTP'}
            </Button>
          </div>
        </div>
        <hr />
        {(otpSentTime && !showCaptcha) && (<OtpForm expiryTimer={expiryTimer} reciever={email} onSubmit={handleSendResetLink}/>)}
        <div className="d-flex justify-content-end controlBox mt-2">
          <div
          className="p-ripple"
          onClick={()=>goToLogin()}
          style={{
            color:'#0defd',
            textDecoration: 'underline',
            cursor: 'pointer',
            display: 'inline-block',
            padding: '4px 8px'
          }}
          >
           Login
           <Ripple/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
