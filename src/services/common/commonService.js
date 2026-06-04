import axiosInstance from "../api/axiosInstance";

export const GetDropdown = async (data, companyId = 1) => {
  const res = await axiosInstance.postRequest(`Common/GetDropdown?companyId=${companyId}`, data);

  if (res?.isSuccess) return res.result;
  else return null;
};
export const GetMenuByRole = async () => {
  const res = await axiosInstance.postRequest("Menu/GetMenuByRole");
  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetSubMenuByRole = async () => {
  const res = await axiosInstance.postRequest("Menu/GetSubMenuByRole");
  if (res?.isSuccess) return res.result;
  else return null;
};
/**
 * Converts an object into a FormData instance.
 * @param {Object} data - The object to convert to FormData.
 * @returns {FormData} - The created FormData instance.
 */
export const createFormData = (data) => {
  const formData = new FormData();

  Object.keys(data).forEach((key) => {
    const value = data[key];

    // Check if the value is a file (e.g., File, Blob)
    if (value instanceof File || value instanceof Blob) {
      formData.append(key, value, value.name || "file");
    } else if (Array.isArray(value)) {
      // Handle arrays by appending each item
      value.forEach((item) => formData.append(`${key}[]`, item));
    } else if (typeof value === "object" && value !== null) {
      // Handle nested objects by converting them to JSON
      formData.append(key, JSON.stringify(value));
    } else {
      // For other types (string, number, boolean, etc.)
      formData.append(key, value);
    }
  });

  return formData;
};

export const searchUserfromKnox = async (userName) => {
  try {
    const res = await axiosInstance.postRequest(
      "Common/GetUserInfo",userName
    );
    return res;
  } catch (error) {
    return error;
  }
};

export const SendReqApproval = async (ApprovalList, comments) => {
  const formData = new FormData();
  formData.append("approvalComments", comments);
  formData.append("userInfos", JSON.stringify(ApprovalList));
  const res = await axiosInstance.postRequest(
    "/Common/SendApproval/SendApproval",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return res;
};

export const GetJD = async (jobCode) => {
  const res = await axiosInstance.postRequest(
    `Job/GetJDByjobcode?jobcode=${jobCode}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
