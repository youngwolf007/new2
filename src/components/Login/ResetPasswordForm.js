
import React, { useState, useEffect, useRef } from 'react';
import forge from "node-forge";
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { jwtDecode } from "jwt-decode";
import { useQuery } from '../../hooks/useQuery';
import { Toast } from "primereact/toast";
import { getPublicEncryptionKey, resetPassword } from "../../services/auth/authService";
import { CaptchaForm } from "./CaptchaForm";
import { useNavigate } from 'react-router-dom';

export default function PasswordForm() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState({});
  const [success, setSuccess] = useState(false);
  const [userName, setUserName] = useState('');
  const [isTokenValid, setIsTokenValid] = useState(false);
  const [resetToken,setResetToken]= useState(null);
  const [publicKey, setPublicKey] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [formData, setFormData] = useState({
    DNTCaptchaInputText: "",
    DNTCaptchaText: "",
    DNTCaptchaToken: "",
  });
  const [encPass, setEncPass] = useState("");
  const [encConfPass, setEncConfPass] = useState("");
  const query = useQuery();
   const navigate = useNavigate();
  const toast = useRef(null);
  const captcharef = useRef(null);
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
  
  const encrypt = (password) => {
    if(!publicKey) throw new Error("Public Key not loaded yet.");
    const encrypted= publicKey.encrypt(password,process.env.REACT_APP_RSA_PADDING);
    return forge.util.encode64(encrypted);
  };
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
      if (showCaptcha && resetToken && encPass && encConfPass) {
        captcharef.current?.loadCaptcha({ resetToken, encPass, encConfPass });
      }
    }, [showCaptcha, resetToken, encPass, encConfPass]);

  const handleFormChange = (captcha) => {
    setFormData(prev=>({...prev,...captcha}));
  };

  const hasSequentialCharacters = (str) => {
    for (let i = 0; i < str.length - 2; i++) {
      const first = str.charCodeAt(i);
      const second = str.charCodeAt(i + 1);
      const third = str.charCodeAt(i + 2);
      if (second === first + 1 && third === second + 1) return true;
    }
    return false;
  };

  const validatePassword = (password) => {
    let errors="";
    if(password.length < 8) errors+=" Password must be 8 charecters or longer.";
    if(password.length > 72) errors+=" Password must be shorter than 72 charecters.";
    if(!(/[a-z]/.test(password) &&
      /[A-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)))errors+=" Password must include uppercase, lowercase, number and special character.";
    if(hasSequentialCharacters(password.toLowerCase()))errors+=" Password must not contain 3 sequential characters like 'abc' or '123'.";
    const newErrors = {};
    newErrors.newPassword=errors;
    setErrorMessage(newErrors);
    return errors.length===0;
  };

  const validateAndShowCaptcha = async () => {
    if (!newPassword || !confirmPassword) return;
    
    const isPasswordValid = validatePassword(newPassword);
    if (!isPasswordValid) return;
    
    if (newPassword !== confirmPassword) {
      setErrorMessage({ confirmPassword: 'Passwords do not match.' });
      setShowCaptcha(false);
      return;
    }
    
    // Clear any previous errors
    setErrorMessage({});
    
    // Encrypt passwords if not already encrypted
    if (!encPass || !encConfPass || publicKey) {
      try {
        const encryptedPass = encrypt(newPassword);
        const encryptedConfPass = encrypt(confirmPassword);
        setEncPass(encryptedPass);
        setEncConfPass(encryptedConfPass);
        setShowCaptcha(true);
      } catch (error) {
        console.error('Encryption error:', error);
      }
    } else {
      setShowCaptcha(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword(newPassword))return;

    if (newPassword !== confirmPassword) {
      const newErrors = {};
      newErrors.confirmPassword='Passwords do not match.';
      setErrorMessage(newErrors);
      return;
    }
    if (formData.DNTCaptchaInputText==="") {
      toast.current?.show({
        severity: 'warn',
        summary: 'Captcha Required',
        detail: 'Please complete the captcha'
      });
      setShowCaptcha(true);
      return;
    }
    try {
      //console.log(window.location.origin);
      if(!isTokenValid)return;
      const {isSuccess,errorMessages} = await resetPassword(resetToken,encPass,encConfPass,formData);
      //console.log(resp);
      if(!(errorMessages==null || errorMessages==="")){
        toast.current?.show({ severity: 'error', summary: 'Failed to Reset Password!', detail: errorMessages });
        captcharef.current?.loadCaptcha({ resetToken, encPass, encConfPass });
      }
      else if(isSuccess) {
        toast.current?.show({ severity: 'info', summary: 'Password Reset', detail: 'Your Password has been reset.' });
        window.location.href = `loginpage`;
      }
    }catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Failed to Reset Password!'});
      captcharef.current?.loadCaptcha({ resetToken, encPass, encConfPass });
    }finally {
      setErrorMessage({});
    }

    //console.log('Password updated:', newPassword);
  };

  if (!isTokenValid) {
    return (
      <div className="card" style={{ maxWidth: '400px', margin: 'auto', marginTop: '2rem' }}>
        <Message severity="error" text="Access denied. Missing or invalid token." />
      </div>
    );
  }

  return (
    <div className="card border-0 h-100 p-3">
      <Toast ref={toast}/>
    <div className="card-body" style={{ maxWidth: '400px', margin: 'auto' }}>
      <p className="fw-semibold my-4"><h3>Change Password</h3></p>
      <p>Hello, <strong>{userName}</strong> 👋</p>
      <div className="mb-4 text-start controlBox">
          <small htmlFor="exampleFormControlInput" className="d-block">
          New Password
          </small>
          <Password
            id="newPassword"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            onBlur={validateAndShowCaptcha}
            toggleMask
            feedback={false}
            required
          />
          {!!errorMessage.newPassword && <small className="p-error">{errorMessage.newPassword}</small>}
        </div>
        <div className="mb-4 text-start controlBox">
          <small htmlFor="exampleFormControlInput1" className="d-block">
          Confirm Password
          </small>
          <Password
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={validateAndShowCaptcha}
            toggleMask
            feedback={false}
            required
          />
          {!!errorMessage.confirmPassword && <small className="p-error">{errorMessage.confirmPassword}</small>}
        </div>
        {showCaptcha && <CaptchaForm ref={captcharef} onCaptchaChange={handleFormChange} formFields={{}} />}
        <div className="row justify-content-md-center g-3">
          <div className="col-md-12">
            <Button
              className="btn btn-dark rounded-5 w-100"
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
            >
             Update Password
            </Button>
          </div>
        </div> 
    </div>
    </div>
  );
}
