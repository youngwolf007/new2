import React, { useEffect, useRef, useState } from "react";
import forge from "node-forge";

import { OtpForm } from "./OtpForm";
import { useNavigate } from "react-router-dom";
import ADSSOLoginButton from "./ADSSOLoginButton";
import { sendLoginOtp,credentialLogin, getPublicEncryptionKey } from "../../services/auth/authService";
import { formatTime } from "../../utils/commonUtils";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Ripple } from "primereact/ripple";
import { use } from "react";
const RESEND_INTERVAL = 60;//1 minute
const EXPIRY_INTERVAL = 10 * 60; // 10 minutes;
const LoginForm = ({goToForgotPassword}) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [otpSentTime, setOtpSentTime] = useState(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [expiryTimer, setExpiryTimer] = useState(0);
  const [publicKey, setPublicKey] = useState(null);

  const toast = useRef(null);
  const navigate = useNavigate();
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
  const validateForm = () => {
    const newErrors = {};
    if (!email.match(/^\S+@\S+\.\S+$/)) newErrors.email = 'Invalid email format';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleEmailChange = (e) => {
    if(errors.email)setErrors((prev) => ({ ...prev, email: '' }));
    setEmail(e.target.value);
  };
  
  const handlePasswordChange = (e) => {
    if(errors.password)setErrors((prev) => ({ ...prev, password: '' }));
    setPassword(e.target.value);
  };
  
  const handleLogin = async (otpValue) => {
    if (!validateForm()) return;
    if (expiryTimer === 0) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'OTP expired. Please resend.' });
      return;
    }

    try {
      //console.log(window.location.origin);
      setIsLoading(true);
      const encPass=encrypt(password);
      const encEmail=encrypt(email);
      const {isSuccess,result,errorMessages} = await credentialLogin(encEmail, encPass, otpValue);
      //console.log(result);
      if(!(errorMessages==null || errorMessages==="")){
        //console.log(errorMessages);
        toast.current?.show({ severity: 'error', summary: 'Failed to login!', detail: errorMessages });
      }
      else if(isSuccess && result && typeof result.accessToken === "string") {
        //window.location.href = `login?accessToken=${result.accessToken}`;
        navigate(`/login?accessToken=${result.accessToken}`);
      }
    }catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to login!' });
    }finally {
      setIsLoading(false);
      setError("");
    }
  };

  const encrypt = (password) => {
    if(!publicKey) throw new Error("Public Key not loaded yet.");
    const encrypted= publicKey.encrypt(password,process.env.REACT_APP_RSA_PADDING);
    return forge.util.encode64(encrypted);
  };
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if(resendTimer>0) return;
    try {
      const encPass=encrypt(password);
      const encEmail=encrypt(email);
      setIsLoading(true);
      const {isSuccess,result,errorMessages} = await sendLoginOtp(encEmail, encPass);
      //console.log(resp);
      if(!(errorMessages==null || errorMessages==="")){
        toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!', detail: errorMessages });
      }
      else if(isSuccess) {
        //console.log("OTP Sent");
        setOtpSentTime(Date.now());
        setResendTimer(RESEND_INTERVAL);
        setExpiryTimer(EXPIRY_INTERVAL);
        toast.current?.show({ severity: 'info', summary: 'OTP Sent', detail: 'An OTP has been sent to your email.' });

      }
    }catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to sent OTP!' });
    }finally {
      setIsLoading(false);
      setError("");
    }

  };

  return (
    <div className="card border-0 h-100 p-3">
      <Toast ref={toast}/>
      <div className="card-body">
        <p className="fw-semibold my-4">Login</p>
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
            onChange={handleEmailChange}
            required
            autoComplete="off"
            invalid = {!!errors.email}
            disabled={isLoading || resendTimer>0}
          />
           {errors.email && <small className="p-error">{errors.email}</small>}

        </div>
        <div className="mb-4 text-start controlBox">
          <small htmlFor="exampleFormControlInput1" className="d-block">
            Password
          </small>
          <InputText
            type="password"
            className="form-control form-control-sm"
            id="exampleFormControlInput1"
            placeholder=""
            value={password}
            onChange={handlePasswordChange}
            required
            autoComplete="off"
            invalid={!!errors.password}
            disabled={isLoading || resendTimer>0}
          />
           {errors.password && <small className="p-error">{errors.password}</small>}
        </div>
        {/* <div className="row justify-content-md-center g-3">
          <div className="col-md-12">
            <button
              className="btn btn-dark rounded-5 w-100"
              type="button"
              onClick={handleLogin}
              disabled={isLoading}
            >
             Old Log In
            </button>
          </div>
        </div> */}
        <div className="row justify-content-md-center g-3 mt-2">
          <div className="col-md-6">
            <Button
              className="btn btn-outline-dark rounded-5 w-100"
              type="button"
              onClick={handleSendOtp}
              disabled={isLoading || resendTimer>0}
            >
              { resendTimer>0 ? `Send OTP in ${formatTime(resendTimer)}`:'Send OTP'}
            </Button>
          </div>
          <div className="col-md-6">
            <ADSSOLoginButton />
          </div>
          
        </div>
        <hr />
        {otpSentTime && (<OtpForm expiryTimer={expiryTimer} reciever={email} onSubmit={handleLogin}/>)}
        <div className="d-flex justify-content-end controlBox mt-2">
          {/* <Button
            small
            label="Forgot Password ?"
            className="p-button-text"
          /> */}
          <div
          className="p-ripple"
          onClick={()=>goToForgotPassword()}
          style={{
            color:'#0defd',
            textDecoration: 'underline',
            cursor: 'pointer',
            display: 'inline-block',
            padding: '4px 8px'
          }}
          >
           Forgot Password ? 
           <Ripple/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
