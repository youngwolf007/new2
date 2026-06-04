import axiosInstance from "../api/axiosInstance";

export const GetVendorsByJobId = async (jobcode) => {
  const res = await axiosInstance.postRequest(
    `/PMG/GetVendorsByJobId?jobcode=${jobcode}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const AssignVendorToJob = async (jobcode, jsonData) => {
  const res = await axiosInstance.postRequest(
    `/PMG/AssignVendorToJob?jobcode=${jobcode}`,
    jsonData
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
