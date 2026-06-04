import React, { useState } from 'react';
import { OtpForm } from './OtpForm';
import ADSSOLoginButton from './ADSSOLoginButton';



const LoginButtons = () => {

  const [showOtp, setShowOtp] = useState(false);
  const handleOtpLogin = () => {

    setShowOtp(true);

  };



  return (

    <div className="row justify-content-md-center g-3 mt-2">
      <div className="col-md-6">
      <button
          className="btn btn-outline-dark rounded-5 w-100"
          type="button"
          onClick={handleOtpLogin}
          disabled={true}
        >
          OTP Login
        </button>
      </div>
      <div className="col-md-6">

        <ADSSOLoginButton/>
      </div>

      {showOtp && <OtpForm />}

    </div>

  );

};



export default LoginButtons;