import axiosInstance from "../../api/axiosInstance";

export const AddEmployeeUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/AddEmployeeUser",
    body
  );

  return res;
};

export const DeleteEmployeeUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/DeleteEmployeeUser",
    body
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const EditEmployeeUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/EditEmployeeUser",
    body
  );

  return res;
};

export const GetAllUsers = async (userType) => {
  const res = await axiosInstance.getRequest(
    `/UserMaster/GetAllUser?userType=${userType}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const AddVendorUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/AddVendorUser",
    body
  );

  return res;
};

export const DeleteVendorUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/DeletVendorUser",
    body
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const EditVendorUsers = async (body) => {
  const res = await axiosInstance.postRequest(
    "/UserMaster/EditVendorUser",
    body
  );

  return res;
};
