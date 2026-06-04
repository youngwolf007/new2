import axiosInstance from "../api/axiosInstance";

export const CreateOnboardingEmployee = async (body) => {
  const res = await axiosInstance.postRequest(
    "Employee/CreateOnboardingEmployee",
    body
  );

  return res;
};

export const GetOnboardingEmployee = async (applicationCode) => {
  const res = await axiosInstance.getRequest(
    `Employee/GetOnboardingEmployee?applicationCode=${applicationCode}`
  );

  return res;
};

export const CreateEmployee = async (body) => {
  const res = await axiosInstance.postRequest("/Employee/CreateEmployee", body);

  return res;
};
