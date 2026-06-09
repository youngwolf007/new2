import React, { useState } from 'react';
import Logo from '../components/Logo';
import LoginForm from '../components/Login/LoginForm';
import '../components/Login/styles.css';
import ForgotPassword from '../components/Login/ForgotPassword';
import AddProfileDemo from '../components/Layout/AddProf/AddProfileDemo';

const LOGIN_IMG_SRC = (process.env.PUBLIC_URL || '') + '/assets/img/login_img.svg';

const WelcomeMessage = React.memo(() => (
  <div className="mt-5 pt-5">
    <h6>Welcome to</h6>
    <h4>Human Resource Management System</h4>
    <img src={LOGIN_IMG_SRC} alt="login" />
  </div>
));

WelcomeMessage.displayName = 'WelcomeMessage';

const Login = () => {
  const [isForgetPassword, setIsForgetPassword] = useState(false);
  const [addProfileVisible, setAddProfileVisible] = useState(true);

  if (process.env.REACT_APP_MOCK_API === 'true') {
    return (
      <div className="p-4">
        <AddProfileDemo jobcode="JOB-DEMO-001" isVisible={addProfileVisible} setIsVisible={setAddProfileVisible} />
      </div>
    );
  }

  return (
    <div className="row gx-5 h-100 align-items-center">
      <div className="col-md-7 login-bg text-center d-none d-md-block h-100">
        <div className="position-absolute top-0 start-0">
          <Logo />
        </div>
        <WelcomeMessage />
      </div>
      <div className="col-md-5">
        <div className="row justify-content-center">
          <div className="col-md-7 col-sm-9">
            <div className="login-card">
              {!isForgetPassword ? (
                <LoginForm goToForgotPassword={()=>setIsForgetPassword(true)}/>
               ) : (
               <ForgotPassword goToLogin={()=>setIsForgetPassword(false)}/>
               )}
            </div>
          </div>
        </div>
      </div>
    </div>

  );

};



export default Login;