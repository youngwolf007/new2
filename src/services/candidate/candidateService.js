import axiosInstance from "../api/axiosInstance";

export const GetJob = async () => {
  const res = await axiosInstance.getRequest(
    `/CandidateAnalysis/GetJob`
  );

  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetJobByJobCode = async (jobCode) => {
  const res = await axiosInstance.getRequest(
    `/Job/GetJDByjobcode?jobcode=${jobCode}`
  );
  if (res?.isSuccess) return res.result;
  else return null;
};

export const GetScoreFilter = async (jobCode) => {
  const res = await axiosInstance.postRequest(
    `CandidateAnalysis/GetScoreFilter?jobcode=${jobCode}`
  );
  //console.log(res);
  if (res?.isSuccess) return res.result;
  else return null;
};

export const SaveScoreFilter = async ({jobCode,filter}) => {

  const res = await axiosInstance.postRequest(
    `CandidateAnalysis/SaveScoreFilter?jobcode=${jobCode}&filterScore=${Number(filter)}`
  );
  //console.log(res);
  if (res?.isSuccess) return res.result;
  else return null;
};