import axiosInstance from "../api/axiosInstance";

export const GenerateResponsibilitiesAI = async (data) => {
  const res = await axiosInstance.postRequest(
    "/GenAi/GenerateResponsibilities/GenerateResponsibilities",
    data
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const EvaluateProfileAI = async (data) => {
  const res = await axiosInstance.postRequest(
    `/GenAi/EvaluateProfile/EvaluateProfile?applicationId=${data.applicationId}&jobcode=${data.jobcode}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
