import { toDate } from "validator";
import axiosInstance from "../api/axiosInstance";
export const GetHRDashboardData = async (fromDate, toDate) => {
  const obj = {
    fromDate: fromDate ? fromDate : null,
    toDate: toDate ? toDate : null,
  };
  const res = await axiosInstance.postRequest(
    `/Candidate/GetHRDashboardData`,
    obj,
  );
  if (res?.isSuccess) return res.result;
  else return null;
};
export const GetHRDasbordAllData = async (fromDate, toDate) => {
  const obj = {
    fromDate: fromDate ? fromDate : null,
    toDate: toDate ? toDate : null,
  };
  const res = await axiosInstance.postRequest(
    `/Candidate/GetHRDashboardDataCombined`,
    obj,
  );
  if (res?.isSuccess) return res.result;
  else return null
};

export const GetHRCandidateDashboardData = async (
  fromDate,
  toDate,
  status,
  docType,
) => {
  const payload = {
    fromDate: fromDate ? fromDate : null,
    toDate: toDate ? toDate : null,
    status: status,
    docType: docType,
  };
  const res = await axiosInstance.postRequest(
    `/Candidate/GetHRCandidateDashboardData`,
    payload,
  );
  if (res?.isSuccess) return res.result;
  else return null;
};
