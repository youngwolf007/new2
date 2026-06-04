import api from "../api/axiosInstance";
import axios from "axios";
import qs from "qs"
import { attachNonce } from "../../utils/nonceUtils";
// Create Axios instance
const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Enables sending cookies with requests
});
axiosInstance.interceptors.request.use(
  (config) => {
    //attachNonce(config);
    return attachNonce(config);
  },
  (error) => Promise.reject(error)
);
export const getADSSOLoginUrl = async () => {
  
  try {
    const response = await axiosInstance.post("/Auth/GetSSOUrl");
    
    if (!!response.data && response.data?.isSuccess) return response.data.result;
    else return null;
  } catch (error) {
    console.log(error);
    return null;
  }
  // try {
  //   const response = await api.postRequest("/Auth/GetSSOUrl");
  //   if (response?.isSuccess) return response.result;
  //   else return null;
  // } catch (error) {
  //   console.error("Failed to get ADSSO login URL:", error);
  //   throw error; // Propagate error for handling in components
  // }
};
export const credentialLogin = async (email, password, otp) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/ExternalLogin",
      {
        email: email.trim(),
        password,
        otp,
      },
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const sendLoginOtp = async (email, password) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/SendLoginOtp",
      {
        email: email.trim(),
        password,
      },
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const sendResetPasswordOtp = async (formData) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/SendPasswordResetOtp", qs.stringify(formData), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
export const CandidateLoginSentOtp = async (formData) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/CandidateLoginOtp", qs.stringify(formData), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    }
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
export const sendResetPasswordLink = async (email, otp) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/SendPasswordResetLink",
      {
        email: email.trim(),
        otp,
      },
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
export const SendCandidateLogin = async (token, otp) => {
  try {
 const response = await axiosInstance.post(
      "/Auth/SendCandidateLogin",
      {
        token,
        otp,
      },
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
export const resetPassword = async (token, newPassword, confirmPassword, captcha) => {
  try {
    const response = await axiosInstance.post(
      "/Auth/ResetPassword",
      {
        token,
        password: newPassword,
        confirmPassword,
        captcha,
      },
    );
    return response.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};
// Function to refresh the access token
export const refreshToken = async () => {
  try {
    // Call the refresh token endpoint
    const response = await api.postRequest(
      "/Auth/Refresh",
      {},
      { skipRefreshInterceptor: true }
    );
    // Return the new access token from the response
    if (response?.isSuccess) return response.result;
    else return null;
  } catch (error) {
    // Handle errors, e.g., by logging or rethrowing
    console.error("Error refreshing token:", error);
    return null;
  }
};

// Function to Logout
export const Logout = async () => {
  try {
    // Call the Logout endpoint
    const response = await api.postRequest(
      "/Auth/Logout",
      {},
      { skipRefreshInterceptor: true }
    );
    //await new Promise((resolve,reject)=>setTimeout(resolve,2000));
    return;
  } catch (error) {
    console.log("err", error);
    return;
  }
};

// Function to switch role
export const SwitchRole = async (currentRole) => {
  try {
    // Call the Logout endpoint
    await api.postRequest(`/Auth/SwitchRole?CurrentRole=${currentRole}`);

    return;
  } catch (error) {
    console.log("err", error);
    return;
  }
};

export const GetCurrentRole = async () => {
  try {
    // Call the Logout endpoint
    const response = await api.postRequest("/Auth/GetCurrentRole");
                                                  
    // Return the new access token from the response
    if (response?.isSuccess) return response.result;
    else return "";
  } catch (error) {
    console.log("err", error);
    return "";
  }
};

export const getPublicEncryptionKey = async () => {
  try {
    const response = await axiosInstance.get("Common/GetEncryptionKey/PublicKey");
    if (!!response.data && response.data?.isSuccess) return response.data.result;
    else return null;
  } catch (error) {
    console.log(error);
    return null;
  }
};


