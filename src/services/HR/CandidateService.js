
import axiosInstance from "../api/axiosInstance";
import { saveAs } from "file-saver";
export const GetAllCandidates = async (docType) => {

    const res = await axiosInstance.postRequest(
        `/Candidate/GetAllCandidate?docType=${docType}`, {}
    );
    if (res?.isSuccess) return res.result;
    else return null;
};


export const UploadCandidateExcel = async (formData) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/CandidateImport`, formData, {
        headers: {
            'Content-Type': 'multiparts/form-data'
        }
    }
    );

    return res;
};

export const InitiateSelectedCandidate = async (docType, selectedCandidate) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/InitiateCandidate`, JSON.stringify({ DocType: docType, CandidateIds: selectedCandidate })
    )

    return res;
}

export const InitiateSelectedCandidateForBackgoundProcess = async (docType, selectedCandidate, vendorId, remarks) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/InitiateCandidateBackgroundProcess`, JSON.stringify({ DocType: docType, CandidateIds: selectedCandidate, vendorId: vendorId, RemarksHRToVendor: remarks })
    )
    return res;
}

export const GetCandidateByID = async (candidateID) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/GetCandidateByID?CandidateID=${candidateID}`);
    console.log(res);
    if (res?.isSuccess) return res.result;
    else return null;
};

export const DownLoadCandidateExcel = async () => {
    try {
        console.log("Fetching file:");
        const response = await axiosInstance.get(
            `/Candidate/DownloadCandidateTemplate`,
            { responseType: "arraybuffer", }
        );
        if (response.status === 200) {
            const contenttype = response.headers["content-type"];
            const blob = new Blob([response.data], {
                type: contenttype,
            });
            saveAs(blob, "UploadCandidateSample.xlsx")
        }
        else {
            console.log("File Download Failed");
            return null;
        }
    } catch (error) {
        console.error("Download error", error);
        return null;
    }
};
export const GetCandidate = async () => {

    const res = await axiosInstance.postRequest(
        `/Candidate/GetCandidate`);

    if (res?.isSuccess) return res.result;
    else return null;
};
export const DeleteCandidateById = async (candidateID) => {

    const res = await axiosInstance.postRequest(
        `/Candidate/DeleteCandidateById?CandidateID=${candidateID}`, {});

    if (res?.isSuccess) return res.result;
    else return null;
};

export const resendEmailInitiateLink = async (docType, candidateID) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/InitialtelinkResendById`, JSON.stringify({ DocType: docType, CandidateIds: `${candidateID}` })
    )
    return res;
}

export const resendBgvEmailInitiateReuploadDocument = async (docType, candidateID) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/InitialteReuploadDocumentToBgvVendor`, JSON.stringify({ DocType: docType, CandidateIds: `${candidateID}` })
    )
    return res;
}


export const GetAllPIForm = async (activeIndex) => {
    const res = await axiosInstance.postRequest("/Candidate/GetAllPISubForm?DocType=" + activeIndex);
    if (res?.isSuccess) return res.result;
    else return null;
};
export const AddPIFormConfiguration = async (body) => {

    const res = await axiosInstance.postRequest(
        "/Candidate/ManagePIFormConfiguration",
        body
    );

    return res;
};


export const FinalyRejectedByHr = async (candidateID, offerName) => {
    const res = await axiosInstance.postRequest(
        `/Candidate/CandidateStatusRejected`, JSON.stringify({ DocType: offerName, CandidateIds: `${candidateID}` })
    );

    if (res?.isSuccess) return res.result;
    else return null;
};

export const FinalyAcceptedByHr = async (candidateID) => {
    const res = await axiosInstance.postRequest(`/Candidate/CandidateStatusAccepted?candidateID=${candidateID}`, {});
    if (res?.isSuccess) return res.result;
    else return null;
};

export const GetAppConfig = async () => {
    const res = await axiosInstance.postRequest("/Candidate/ManageAppConfiguration");
    if (res?.isSuccess) return res.result;
    else return null;
};
// export const GetConfigurations = async () => {
//     const res = await axiosInstance.postRequest("/Master/ManageDepartment");

//     if (res?.isSuccess) return res.result;
//     else return null;
// };
export const UpdateConfigurations = async (body) => {
    const res = await axiosInstance.postRequest(
        "Candidate/ManageAppConfiguration",
        body
    );

    return res;
};
export const getConfigurationById = async (body) => {
    const res = await axiosInstance.postRequest("/Candidate/ManageAppConfiguration", body);
    if (res?.isSuccess) return res.result;
    else return null;
}

export const deleteConfigurationById = async (body) => {
    const res = await axiosInstance.postRequest("/Candidate/ManageAppConfiguration", body);

    return res
}
export const GetVendorDropDownList = async (VendorTypeId, companyId = 1, bgp) => {
    const res = await axiosInstance.getRequest(
        `/Candidate/GetVendorDropdownBackgoundProcess?companyId=${companyId}&VendorTypeId=${VendorTypeId}&isBgp=${bgp}`
    );
    return res;
};

export const getAllReportDownloadFileByHR = async (candidateId) => {
    try {
        const response = await axiosInstance.get(
            `/Candidate/DownloadReportzip`,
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