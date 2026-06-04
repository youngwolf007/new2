import React, { useState } from "react";
import { getADSSOLoginUrl} from "../../services/auth/authService";
import { Button } from "primereact/button";
import { ProgressSpinner } from "primereact/progressspinner";


const ADSSOLoginButton = () => {
  // Function to fetch the ADSSO login URL and redirect the user
  const [isLoading, setIsLoading] = useState(false);
  const handleLogin = async () => {
    try {
      setIsLoading(true);
      const adssologinUrl = await getADSSOLoginUrl();
      // Redirect user to the ADSSO login page
      if (adssologinUrl!=null) {
        window.location.href = adssologinUrl;
      }
    } catch (error) {
      console.error("Failed to get ADSSO login URL:", error);
      window.location.href = `logout`;
    }finally{
      setIsLoading(false);
    }
  };
  return (
    <>
        <Button
          className="btn btn-outline-dark rounded-5 w-100"
          type="button"
          onClick={handleLogin}
          disabled={isLoading}
        >
        { isLoading ? `Loading...`:'ADSSO Login'}
        </Button>

    </>
  );
};
export default ADSSOLoginButton;
