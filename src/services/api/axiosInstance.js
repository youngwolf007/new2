import axios from "axios";
import { refreshToken } from "../auth/authService";
import { getAccessToken, setAccessToken } from "../../utils/tokenUtils";
import { attachNonce } from "../../utils/nonceUtils";

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

// 🔹 Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      config.withCredentials = false;
    }

    // ✅ Add nonce for POST
    return attachNonce(config);
  },
  (error) => Promise.reject(error)
);

// 🔹 Response interceptor (token refresh + retry)
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.skipRefreshInterceptor) {
        window.location.href = "logout";
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshToken();

        if (!newAccessToken) {
          window.location.href = "logout";
          return Promise.reject(error);
        }

        setAccessToken(newAccessToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        // ✅ IMPORTANT: regenerate nonce on retry
        attachNonce(originalRequest);

        return axiosInstance(originalRequest);
      } catch (err) {
        console.log(`Error: ${err}`);
        window.location.href = "logout";
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

// 🔹 Generic GET
axiosInstance.getRequest = async (url, params = {}, config = {}) => {
  try {
    const response = await axiosInstance.get(url, { params, ...config });
    return response?.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};

// 🔹 Generic POST
axiosInstance.postRequest = async (url, data = {}, config = {}) => {
  try {
    const response = await axiosInstance.post(url, data, config);
    return response?.data;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export default axiosInstance;