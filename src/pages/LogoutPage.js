import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Logout } from "../services/auth/authService";
import { getAccessToken} from "../utils/tokenUtils";
import { ProgressSpinner } from "primereact/progressspinner";
import { clearLoggedinUser } from "../utils/authUtils";
import { useDispatch } from "react-redux";

const LogoutPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const accessToken = getAccessToken();

    const handleLogout = async () => {
      try {
        setLoading(true);
        const timeout = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Logout API timeout")), 8000)
        );
        if (accessToken) await Promise.race([Logout(), timeout]);
        //clear user
        clearLoggedinUser(dispatch);
        setLoading(false);
      }catch (error) {
        console.error("Failed to logout:", error);
      }
      finally{
        //navigate("/loginpage");
        window.location.href = `loginpage`;
      }
    };
    handleLogout();
  }, []);

  return (
    <div>
      {loading && (
        <div className="spinner-container d-flex justify-content-center align-items-center vh-100">
          <ProgressSpinner />
        </div>
      )}
    </div>
  );
};

export default LogoutPage;
