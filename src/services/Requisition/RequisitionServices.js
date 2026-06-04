import axiosInstance from "../api/axiosInstance";

export const SaveTempRequisition = async (data, otherdata) => {
  const formData = new FormData();
  formData.append("requestTypeId", data.requestType.id);
  formData.append("departmentID", data.department.id);
  formData.append("requitionTitle", data.requitionTitle);
  formData.append("projectID", data.project.id);
  formData.append("DetailsInstruction", "");
  formData.append("empTypeID", data.empType.id);
  formData.append("peNumber", data.peNumber);
  formData.append("attachment", data.attachment);

  formData.append("jobDiscription.jobTitle", data.jobRequirements[0].jobTitle);
  formData.append(
    "jobDiscription.locationId",
    data.jobRequirements[0].locationID.id,
  );
  formData.append(
    "jobDiscription.workEnvironmentId",
    data.jobRequirements[0].workEnvironmentID.id,
  );
  formData.append(
    "jobDiscription.jobShiftId",
    data.jobRequirements[0].jobShiftID.id,
  );
  formData.append(
    "jobDiscription.jobCreate.postions",
    data.jobRequirements[0].postions,
  );
  formData.append("jobDiscription.minExp", data.jobRequirements[0].minExp);
  formData.append("jobDiscription.maxExp", data.jobRequirements[0].maxExp);
  formData.append(
    "jobDiscription.expUnit",
    data.jobRequirements[0].expUnit.code,
  );
  formData.append(
    "jobDiscription.minDuration",
    data.jobRequirements[0].minDuration,
  );
  formData.append(
    "jobDiscription.maxDuration",
    data.jobRequirements[0].maxDuration,
  );
  formData.append(
    "jobDiscription.durationUnit",
    data.jobRequirements[0].durationUnit.code,
  );
  formData.append(
    "jobDiscription.designationId",
    data.jobRequirements[0].designation.id,
  );
  formData.append(
    "jobDiscription.primarySkill",
    data.jobRequirements[0].primarySkill.join(", "),
  );
  formData.append(
    "jobDiscription.secondarySkill",
    data.jobRequirements[0].secondarySkill.join(", "),
  );

  formData.append(
    "jobDiscription.jobCreate.requirements",
    otherdata.requirements,
  );
  formData.append(
    "jobDiscription.responsibilities",
    otherdata.responsibilities,
  );
  formData.append(
    "jobDiscription.jobCreate.attachement",
    otherdata.attachement,
  );
  formData.append(
    "jobDiscription.certification",
    otherdata.certification !== "" ? otherdata.certification.join(", ") : "",
  );
  formData.append(
    "jobDiscription.qualification",
    otherdata.qualification?.join(", "),
  );

  const res = await axiosInstance.postRequest(
    "/PM/CreateRequisitionRequest",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return res;
};

export const getTempRequisitionData = async () => {
  const res = await axiosInstance.postRequest(
    `PM/GetTempRequisitionByUserId`,
    {},
  );

  return res?.result;
};

export const deleteJobById = async (jobId, reqId) => {
  const res = await axiosInstance.postRequest(
    `PM/DeleteJobById?jobId=${jobId}&ReqId=${reqId}`,
  );

  return res.result;
};
export const getJobById = async (jobId, reqId) => {
  const res = await axiosInstance.postRequest(
    `PM/GetTempRequisitionByJobIdAndReqId?jobId=${jobId}&ReqId=${reqId}`,
  );

  return res.result;
};

export const UpdateTempRequisition = async (data, otherdata) => {
  const formData = new FormData();
  formData.append("ReqId", otherdata.RqeId);
  formData.append("jobId", otherdata.jobId);
  formData.append("requestTypeId", data.requestTypeId);
  formData.append("departmentID", data.departmentId);
  formData.append("requitionTitle", data.requitionTitle);
  formData.append("projectID", data.projectId);
  formData.append("DetailsInstruction", "");
  formData.append("empTypeID", data.empTypeId);
  formData.append("peNumber", data.peNumber);
  formData.append("attachment", data.attachment);

  formData.append("jobDiscription.jobTitle", data.jobTitle);
  formData.append("jobDiscription.locationId", data.locationID);
  formData.append("jobDiscription.workEnvironmentId", data.workEnvironmentID);
  formData.append("jobDiscription.jobShiftId", data.jobShiftID);
  formData.append("jobDiscription.jobCreate.postions", data.postions);
  formData.append("jobDiscription.minExp", data.minExp);
  formData.append("jobDiscription.maxExp", data.maxExp);
  formData.append("jobDiscription.expUnit", data.expUnit);
  formData.append("jobDiscription.minDuration", data.minDuration);
  formData.append("jobDiscription.maxDuration", data.maxDuration);
  formData.append("jobDiscription.durationUnit", data.durationUnit);
  formData.append("jobDiscription.designationId", data.designation);
  formData.append("jobDiscription.primarySkill", data.primarySkill);
  formData.append("jobDiscription.secondarySkill", data.secondarySkill);

  formData.append("jobDiscription.jobCreate.requirements", data.requirements);
  formData.append("jobDiscription.responsibilities", data.responsibilities);
  formData.append("jobDiscription.jobCreate.attachement", data.attachement);
  formData.append("jobDiscription.certification", data.certification);
  formData.append("jobDiscription.qualification", data.qualification);

  const res = await axiosInstance.postRequest(
    "/PM/UpdateRequisitionRequest",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return res;
};

export const moveTempRequisition = async () => {
  const res = await axiosInstance.postRequest(`PM/MoveRequisitionFromTemp`, {});

  return res.result;
};

export const getPredefineApprovalDetail = async () => {
  const res = await axiosInstance.postRequest(
    `PM/GetPredefineApprovalDetail`,
    {},
  );

  return res.result;
};

export const DownloadJobAttachment = async (filename) => {
  const response = await axiosInstance.post(
    `/PM/DownloadJobAttacmentByFileName?resumeFile=${filename}`,
    {},
    { responseType: "blob" },
  );
  if (response.status === 200) {
    const blob = new Blob([response.data], {
      type: response.headers["content-type"],
    });
    const name = response.headers["content-disposition"]
      ? response.headers["content-disposition"].split(
          "filename="[1].replace(/"/g, ""),
        )
      : "resume-file";
    return { blob, name };
  } else return null;
};
export const GetReqDropDown = async (role) => {
  const res = await axiosInstance.getRequest(
    "RequestManagement/GetReqDropDown",
  );

  if (res?.isSuccess) return res.result;
  else return null;
};
