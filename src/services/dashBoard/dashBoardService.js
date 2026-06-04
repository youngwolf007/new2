import axiosInstance from "../api/axiosInstance";

export const GetRequisitionStatusDropDown = async () => {
  const res = await axiosInstance.getRequest(
    "/RequestManagement/GetStatusDropDown"
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetAllRequisitionSummary = async (data) => {
  const res = await axiosInstance.postRequest(
    "RequestManagement/GetAllRequisitionSummary",
    data
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetAllJobSummaryByRequisition = async (reqCode) => {
  const res = await axiosInstance.postRequest(
    `/RequestManagement/GetAllJobSummaryByRequisition?reqCode=${reqCode}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

// export const GetStatusCount = async (jsonData) => {
//   const res = await axiosInstance.postRequest(
//     "RequestManagement/GetStatusCount",
//     jsonData
//   );

//   if (res?.isSuccess) return res.result;
//   else return null;
// };
