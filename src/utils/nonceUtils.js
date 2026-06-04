import { v4 as uuidv4 } from "uuid";

// 🔹 Helper to attach NONCE + timestamp
export const attachNonce = (config) => {
  //console.log(`attachNonce called with config: ${config}`);
  const requestid=uuidv4();
  const timestamp = Date.now();
  //console.log(`Request Id: ${requestid}, Timestamp: ${timestamp}`);
  if (config.method?.toLowerCase() === "post") {
    config.headers = config.headers || {};
    config.headers["X-Request-Id"] = requestid;
    config.headers["X-Timestamp"] = Date.now();
  }
  return config;
};
