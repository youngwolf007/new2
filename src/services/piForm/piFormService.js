import axiosInstance from "../api/axiosInstance";

// API utilities for form operations
export const GetFormInfo = async (type) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetFullFormInfo?type=${type}`
  );
  return res;
  // if (res?.isSuccess) return res.result;
  // else return null;
};

export const GetFormDataInfo = async (type) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetFullPIFormDataWithInfo?type=${type}`
  );
  return res;
  // if (res?.isSuccess) return res.result;
  // else return null;
};
export const GetSubformDataInfo = async (formName, formUID) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetFormDataWithInfo/${formName}?formUID=${formUID}`
  );
  return res;
  //else return null;
};
export const GetFormDataInfoByCandId = async (type, candidateId) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetFullPIFormDataWithInfo/${candidateId}?type=${type}`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
export const VerifyForm = async (formName, formUID, candidateId, status, remarks = '') => {
  try {
    const requestBody = {
      FormName: formName,
      FormUID: formUID,
      Remarks: remarks,
      Status: status,
      CandidateId: candidateId
    };
    const res = await axiosInstance.post(`/PIForm/UpdateFormVerification/${formName}`, requestBody);
    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    console.error("Error in verify form service", e)
    return null;
  }
};


// API utilities for form operations
export const SaveForm = async (formName, values, temp = false) => {
  console.log(formName, values);
  //console.log(values);
  // values.forEach((value,key)=>console.log(key,value));
  try {
    const config = temp ? { params: { temp: true } } : {};
    const res = await axiosInstance.post(`/PIForm/Save/${formName}`, values, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      ...config
    });

    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    return null;
  }
};

// API utilities for form operations
export const DeclareAndSubmit = async (formName, values) => {
  console.log(formName, values);
  //console.log(values);
  // values.forEach((value,key)=>console.log(key,value));
  try {
    const res = await axiosInstance.post(`/PIForm/SubmitWithDeclaration/${formName}`, values, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    console.log(res);
    if (res?.status === 200) return res.data;
    //else throw exception;
  } catch (e) {
    return null;
  }
};

// API utilities for form operations
export const UpdateForm = async (formName, values, temp = false) => {
  try {
    const config = temp ? { params: { temp: true } } : {};

    const res = await axiosInstance.post(`/PIForm/Update/${formName}`, values, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      ...config
    });

    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    return null;
  }
};

// API utilities for form operations
export const DeleteForm = async (formUID) => {
  try {
    const formData = new FormData();
    formData.append('FormUID', formUID);

    const res = await axiosInstance.post(`/PIForm/Delete`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (res?.status === 200) return res.data;
    return null;
  } catch (e) {
    console.error('Delete form error:', e);
    return null;
  }
};

export const reviewForm = async (formName, formUID, action, reviewData = {}) => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock successful response
    return {
      success: true,
      data: {
        formUID,
        action, // 'approve' or 'reject'
        status: action === 'approve' ? 'approved' : 'rejected',
        remarks: reviewData.message || `Form ${action}ed by reviewer`,
        message: `Form ${action}ed successfully`
      }
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to ${action} form`
    };
  }
};

export const getFile = async (formName, formUID, filename) => {
  try {
    console.log("Fetching file:", formName, formUID, filename);
    const response = await axiosInstance.post(
      `/PIForm/Download/${formName}?fileName=${filename}&formUID=${formUID}`,
      {},
      { responseType: "blob" }
    );

    if (response.status === 200) {
      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      return window.URL.createObjectURL(blob);
    } else return null;
  } catch (e) {
    return null;
  }
};

export const getFileByCandidateID = async (candidateId, formName, formUID, filename) => {
  try {
    console.log("Fetching file:", formName, formUID, filename);
    const response = await axiosInstance.post(
      `/PIForm/Download/${formName}/${candidateId}?fileName=${filename}&formUID=${formUID}`,
      {},
      { responseType: "blob" }
    );

    if (response.status === 200) {
      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      return window.URL.createObjectURL(blob);
    } else return null;
  } catch (e) {
    return null;
  }
};

export const getReportByCandidateID = async (candidateId, formName, filename) => {
  try {
    const response = await axiosInstance.post(
      `/PIForm/DownloadReport/${formName}/${candidateId}?fileName=${filename}`,
      {},
      { responseType: "blob" }
    );

    if (response.status === 200) {
      const blob = new Blob([response.data], {
        type: response.headers["content-type"],
      });
      return window.URL.createObjectURL(blob);
    } else return null;
  } catch (e) {
    return null;
  }
};

export const getCommentHistoryData = async (selectedCandidate, formUID) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetFullHistoryDataByCandidateId?formUID=${formUID}&candidateId=${selectedCandidate}`
  );
  if (res?.isSuccess) return res.result;
  else return null;
};
export const GetAllBgvConfigurationFormName = async (canId) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetAllBgvConfigurationForm?canId=${canId}`
  );
  return res;
};
export const GetAllBvpReportDetailsByCandidateId = async (canId) => {
  const res = await axiosInstance.postRequest(
    `/PIForm/GetBgvReportByCandidateId?candidateId=${canId}`
  );
  return res;
};