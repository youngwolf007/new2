import axiosInstance from "../api/axiosInstance";
export const CreateCompany = async (body) => {
    const res = await axiosInstance.postRequest(
        "Master/ManageCompany",
        body
    );

    return res;
};


export const GetCompany = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageCompany");
    if (res?.isSuccess) return res.result;
    else return null;
};
export const GetVendorProcessDropDownList = async () => {
  const res = await axiosInstance.getRequest(
    `/Master/GetVendorDropdownProcess`
  );
  return res;
};

export const getCompanyById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageCompany", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteCompanyById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageCompany", body);

    return res
}


export const CreateDepartment = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageDepartment",
        body
    );

    return res;
};


export const GetDepartment = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageDepartment");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getDepartmentById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageDepartment", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteDepartmentById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageDepartment", body);

    return res
}


export const CreateCertificate = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageCertificate",
        body
    );

    return res;
};


export const GetCertificate = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageCertificate");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getCertificateById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageCertificate", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteCertificateById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageCertificate", body);

    return res
}

export const CreateDesignation = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageDesignation",
        body
    );

    return res;
};
export const GetDesignation = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageDesignation");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getDesignationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageDesignation", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteDesignationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageDesignation", body);

    return res
}


export const CreateQualification = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageQualification",
        body
    );

    return res;
};
export const GetQualification = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageQualification");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getQualificationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageQualification", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteQualificationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageQualification", body);

    return res
}

export const CreateRequestType = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageRequestType",
        body
    );

    return res;
};
export const GetRequestType = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageRequestType");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getRequestTypeById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageRequestType", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteRequestTypeById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageRequestType", body);

    return res
}

export const CreateRole = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageRole",
        body
    );

    return res;
};
export const GetRole = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageRole");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getRoleById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageRole", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteRoleById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageRole", body);

    return res
}

export const CreateSkill = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageSkill",
        body
    );

    return res;
};
export const GetSkill = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageSkill");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getSkillById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageSkill", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteSkillById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageSkill", body);

    return res
}

export const CreateWorkEnvironment = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageWorkEnvironment",
        body
    );

    return res;
};
export const GetWorkEnvironment = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageWorkEnvironment");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getWorkEnvironmentById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageWorkEnvironment", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteWorkEnvironmentById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageWorkEnvironment", body);

    return res
}


export const CreateUserType = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageUserType",
        body
    );

    return res;
};
export const GetUserType = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageUserType");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getUserTypeById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageUserType", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteUserTypeById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageUserType", body);

    return res
}

export const CreateLocation = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageLocation",
        body
    );

    return res;
};
export const GetLocation = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageLocation");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getLocationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageLocation", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteLocationById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageLocation", body);

    return res
}

export const CreateApprovalMatrix = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageApprovalMatrix",
        body
    );

    return res;
};
export const GetApprovalMatrix = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageApprovalMatrix");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getApprovalMatrixById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageApprovalMatrix", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteApprovalMatrixById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageApprovalMatrix", body);

    return res
}


export const GetAllEmployees = async () => {
    const res = await axiosInstance.postRequest("/Master/GetAllEmployees");

    if (res?.isSuccess) return res.result;
    else return null;
};


export const CreateVendor = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageVendor",
        body
    );

    return res;
};
export const GetVendor = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageVendor");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getVendorById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageVendor", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteVendorById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageVendor", body);

    return res
}

export const CreateProject = async (body) => {

    const res = await axiosInstance.postRequest(
        "Master/ManageProject",
        body
    );

    return res;
};
export const GetProject = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageProject");

    if (res?.isSuccess) return res.result;
    else return null;
};

export const getProjectById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageProject", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteProjectById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageProject", body);

    return res
}

export const CreateShift = async (body) => {
    const res = await axiosInstance.postRequest(
        "Master/ManageShift",
        body
    );

    return res;
};
export const GetShift = async () => {
    const res = await axiosInstance.postRequest("/Master/ManageShift");

    if (res?.isSuccess) return res.result;
    else return null;
}

export const getShiftById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageShift", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteShiftById = async (body) => {
    const res = await axiosInstance.postRequest("/Master/ManageShift", body);

    return res
}