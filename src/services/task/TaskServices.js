import axiosInstance from "../api/axiosInstance";

export const GetTask = async (jobCode) => {
  const res = await axiosInstance.postRequest(`Task/GetTask?jobCode=${jobCode}`);

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetInprogressJob = async (reqCode) => {
  const res = await axiosInstance.postRequest(
    `Task/GetInprogressJob?reqCode=${reqCode}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
