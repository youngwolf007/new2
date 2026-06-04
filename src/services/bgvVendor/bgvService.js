import axiosInstance from "../api/axiosInstance";
import { saveAs } from "file-saver";
export const GetAllVendorCandidates = async (docType) => {
  const res = await axiosInstance.postRequest(
    `/Bgv/GetAllCandidatesAssignedToVendor?docType=${docType}`, {}
  );
  if (res?.isSuccess) return res.result;
  else return null;
};
export const getAllFileByCandidateID = async (candidateId) => {
  try {
    const response = await axiosInstance.get(
      `/Bgv/Downloadzip`,
      {
        params: { canId: candidateId },
        responseType: "blob",
      }
    );
    return response.data; // axios gives blob here
  } catch (error) {
    console.error("API error:", error);
    throw error;
  }
};

export const UploadCandidateReports = async (candidateID, decision, formData, remark) => {
  const response = await axiosInstance.post(`/Bgv/UploadCandidateReports`, formData, { params: { candidateID: candidateID, decision: decision, remarks: remark }, headers: { "Content-Type": "multipart/form-data" }, });
  return response.data;
}

