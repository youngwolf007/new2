import axiosInstance from "../api/axiosInstance";

export const GetProfileStatusDropdown = async () => {
  const res = await axiosInstance.getRequest(
    "/ProfileMaster/ProfileStatusDropdown"
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetProfile = async (data) => {
  const res = await axiosInstance.postRequest(
    "ProfileMaster/GetAllProfile",
    data
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const ProfileEvaluationLog = async (data) => {
  const res = await axiosInstance.postRequest(
    `/ProfileMaster/ProfileEvaluationLog?JobApplicationCode=${data}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetEvaluationDropdown = async (weight) => {
  const res = await axiosInstance.getRequest(
    `/ProfileMaster/EvaluationDropDown?weight=${weight}`
  );

  return res;
};

//FOR HR AND PMG
export const Evaluation = async (data) => {
  const res = await axiosInstance.postRequest(
    "ProfileMaster/ProfileEvaluation",
    data
  );

  return res;
};

export const PMProfileEvaluation = async (data) => {
  const res = await axiosInstance.postRequest(
    "ProfileMaster/PMProfileEvaluation",
    data
  );

  return res;
};

export const GetProfiles = async (jsonData) => {
  const res = await axiosInstance.postRequest(`/Profile/GetProfiles`, jsonData);

  if (res?.isSuccess) return res.result;
  else return null;
};
export const GetProfilesWithEvaluation = async (jsonData) => {
  const res = await axiosInstance.postRequest(
    `/Profile/GetProfilesWithAnalysis`,
    jsonData
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const AddProfile = async (formData) => {
  try {
    const res = await axiosInstance.post(`/Profile/AddProfileToJob`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    return null;
  }
};

export const DeleteProfile = async (applicationcode) => {
  const res = await axiosInstance.postRequest(
    `Profile/DeleteProfile?applicationcode=${applicationcode}`
  );
  return res;
};
export const DownloadResume = async (filename) => {
  try {
    const response = await axiosInstance.post(
      `/Profile/DownloadResumeByFileName?resumeFile=${filename}`,
      {},
      { responseType: "blob" }
    );

    if (response.status === 200) {
      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      const name = response.headers["content-disposition"]
        ? response.headers["content-disposition"].split(
            "filename="[1].replace(/"/g, "")
          )
        : "resume-file";
      return { blob, name };
    } else return null;
  } catch (e) {
    return null;
  }
};

export const UploadFile = async (formData) => {
  try {
    const res = await axiosInstance.post(`/File/Upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    return null;
  }
};

export const ExtractResumeDetails = async (data) => {
  try {
    const res = await axiosInstance.postRequest(
      `/GenAi/ExtractResumeDetails/ExtractResumeDetails`,
      data
    );

    if (res?.isSuccess) return res.result;
    return null;
  } catch (e) {
    return null;
  }
};
