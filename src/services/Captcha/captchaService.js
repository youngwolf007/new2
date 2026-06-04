import axios from "axios";
import { attachNonce } from "../../utils/nonceUtils";
// Create Axios instance
const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Enables sending cookies with requests
});
axiosInstance.interceptors.request.use(
  (config) => {
    attachNonce(config);
    return config;
  },
  (error) => Promise.reject(error)
);

export const getCaptcha = async (context) => {

  try {
    const payload = JSON.stringify(context);
    const response = await axiosInstance.post("/api/Captcha", payload);
    if (!!response.data) return response.data;
    else return null;
  } catch (error) {
    console.log(error);
    return null;
  }
};