import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { setAccessToken } from "../utils/tokenUtils";
import { useQuery } from "../hooks/useQuery";
import { ProgressSpinner } from "primereact/progressspinner";
import { useDispatch, useSelector } from "react-redux";
import { getLoggedinUser } from "../utils/authUtils";
import { setAppReady } from "../features/Auth/appSlice";
import { Message } from 'primereact/message';
import { refreshToken } from "../services/auth/authService";
const LoginRedirectPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = useQuery();
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const isReady = useSelector((state) => state.app.isReady);
  const msg="Access denied. Missing or invalid token.";
  useEffect(()=>{
    dispatch(setAppReady(false));
  },[dispatch])
  const accessToken = query.get("accessToken");
  useEffect(() => {
    if(!!isReady)return;
    
    if(accessToken) {
      initialize();
      
    } else {
      setLoading(false);
      dispatch(setAppReady(true));
      navigate(`/accessDenied?test=${msg}`);
    }
  },[isReady,navigate,dispatch]);


  
  const initialize = async () => {
    setAccessToken(accessToken);
    navigate(location.pathname,{replace:true});
    var newAccessToken = await refreshToken();
    if (!newAccessToken) {
      setLoading(false);
      dispatch(setAppReady(true));
      navigate('/logout');
      return;
    }
    else{
      setAccessToken(newAccessToken);
      const user = await getLoggedinUser(dispatch);
      // Redirect to logout if user is not logged in
      if (!user){
        setLoading(false);
        dispatch(setAppReady(true));
        navigate('/logout');
        return;
      }
      else{
        //setLoading(false);
        dispatch(setAppReady(true));
        navigate('/');
      }
    }
   
  };
  if (loading) {
    return (
      <div>
          <div className="spinner-container d-flex justify-content-center align-items-center vh-100">
            <ProgressSpinner />
          </div>
      </div>
    );
  }
  return (
    <div className="card" style={{ maxWidth: '400px', margin: 'auto', marginTop: '2rem' }}>
      <Message severity="error" text={msg} />
    </div>
  );
};

export default LoginRedirectPage;
