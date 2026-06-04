import React, { useEffect, useRef, useState } from "react";
import CandidateToolbar from "./CandidateToolbar";
import CandidateTable from "./CandidateTable";
import {
  DeleteCandidateById,
  GetAllCandidates,
  UploadCandidateExcel,
  InitiateSelectedCandidate,
  InitiateSelectedCandidateForBackgoundProcess,
  resendEmailInitiateLink,
  resendBgvEmailInitiateReuploadDocument,
} from "../../../../services/HR/CandidateService";
import "./styles/employeeTable.css";
import Loader from "../../../Loader";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import EmployeeProfile from "../../EmpDetails/EmployeeProfile";
import { GetFormDataInfoByCandId } from "../../../../services/piForm/piFormService";
export default function CandidateMaster() {
  const [candidates, setCandidates] = useState([]);
  const [showLoader, setShowLoader] = useState(false);
  const [data, setData] = useState([]);
  const [isError, setIsError] = useState(false);
  const [selectedIds, setSelectedIds] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [docType, setDocType] = useState(0);
  const [backData, setBackData] = useState(false);
  const [showView, setShowView] = useState(false);

  useEffect(() => {
    GetAllCandidates(docType).then((data) => setCandidates(data));
  }, [showLoader, docType, backData]);

  const handelFileUpload = async (file) => {
    setShowLoader(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await UploadCandidateExcel(formData);
    if (!res.isSuccess) {
      setIsError(true);
      setData(res);
      setShowLoader(false);
      return { success: false };
    }
    setShowLoader(false);
    return { success: true };
  };

  const handelRowSelected = (selectedIds) => {
    const ids = (selectedIds || []).map((item) => item.candidateID).join(",");
    setSelectedIds(ids);
  };

  const handelSidBar = ({ isVisible, CandidateID }) => {
    setSelectedCandidate(CandidateID);
    setShowSidebar(isVisible);
  };

  const handleCandidateBack = () => {
    setShowSidebar(false);
    setBackData(true);
  };

  const hideSideBar = () => {
    setShowSidebar(false);
  };

  const handelDocTypeChanged = (docType) => {
    setDocType(docType.code);
  };

  const fetchFormData = async (OfferTypeName) => {
    if (!selectedCandidate) throw new Error("invalid candidateid");
    try {
      var data = await GetFormDataInfoByCandId(
        OfferTypeName,
        selectedCandidate
      );
      return data;
    } catch (error) {
      console.error("Error fetching form data:", error);
      return [];
    }
  };

  const resentBgvLink = async (candidateId) => {
    confirmDialog({
      message: "Do you want to send this to the Vendor for resubmitting the candidate report?",
      header: "Resubmission Report",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept: async () => {
        setShowLoader(true);
        const res = await resendBgvEmailInitiateReuploadDocument(
          docType.toString(),
          candidateId
        );
        if (res.isSuccess) {
          setShowLoader(false);
          toast.current.show({
            severity: "success",
            summary: "Resubmiited Email Sent Successfully!",
            life: 3000,
          });
        } else {
          setShowLoader(false);
          toast.current.show({
            severity: "error",
            summary:
              res?.errorMessages == null
                ? "something went wrong!"
                : res.errorMessages,
            life: 3000,
          });
        }
      },
      reject: () => {
        setShowLoader(false);
      },
    });

  }

  const resendInitiateLink = async (candidateId) => {
    confirmDialog({
      message: "Do you want to send the reminder email?",
      header: "Reminder Email",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept: async () => {
        setShowLoader(true);
        const res = await resendEmailInitiateLink(
          docType.toString(),
          candidateId
        );
        if (res.result) {
          setShowLoader(false);
          toast.current.show({
            severity: "success",
            summary: "Reminder email sent Successfully!",
            life: 3000,
          });
        } else {
          setShowLoader(false);
          toast.current.show({
            severity: "error",
            summary:
              res?.errorMessages == "" && res.result == false
                ? "you cannot send more than 5 emails in a day!"
                : res.errorMessages,
            life: 3000,
          });
        }
      },
      reject: () => {
        setShowLoader(false);
      },
    });
  };

  const handelDeleteCandidate = async (candidateId) => {
    confirmDialog({
      message: "Do you want to delete this record?",
      header: "Delete Confirmation",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept: async () => {
        setShowLoader(true);
        const res = await DeleteCandidateById(candidateId);
        if (res) {
          setShowLoader(false);
          toast.current.show({
            severity: "success",
            summary: "Candidate deleted successfully!",
            life: 3000,
          });
        } else {
          setShowLoader(false);
          toast.current.show({
            severity: "error",
            summary:
              res?.errorMessages == null
                ? "something went wrong!"
                : res.errorMessages,
            life: 3000,
          });
        }
      },
      reject: () => {
        setShowLoader(false);
      },
    });
  };


  const handleInitiateSelectedCandidateForBackgoundProcess = async (selectedDoc, selectedIds, vendorId, remarks) => {
    const resp = await InitiateSelectedCandidateForBackgoundProcess(selectedDoc, selectedIds, vendorId, remarks);
    GetAllCandidates(docType).then((data) => setCandidates(data));
    if (resp.isSuccess == true) {
      toast.current.show({
        severity: "success",
        summary:
          "Selected Candidate has been successfully sent to the selected Vendor.!",
        life: 3000,
      });
    } else {
      toast.current.show({
        severity: "error",
        summary: "Please try after sometimes.!",
        life: 3000,
      });
    }
  };

  const handleInitiateSelectedCandidate = async (selectedDoc, selectedIds) => {
    const resp = await InitiateSelectedCandidate(selectedDoc, selectedIds);
    GetAllCandidates(docType).then((data) => setCandidates(data));
    if (resp.isSuccess == true) {
      toast.current.show({
        severity: "success",
        summary:
          "Initiated link has been successfully sent to the selected candidates.!",
        life: 3000,
      });
    } else {
      toast.current.show({
        severity: "error",
        summary: "Please try after sometimes.!",
        life: 3000,
      });
    }
  };

  const toast = useRef(null);
  return (
    <>
      <Toast ref={toast} />
      <ConfirmDialog />
      {showLoader && <Loader />}
      <div className="emp-master">
        {showSidebar === false && (
          <CandidateToolbar
            onFileUpload={handelFileUpload}
            selectedIds={selectedIds}
            isError={isError}
            data={data}
            showSidebar={showSidebar}
            onHideBar={hideSideBar}
            selectedCandidate={selectedCandidate}
            docType={docType}
            candidates={candidates}
            onInitiateSelectedCandidate={handleInitiateSelectedCandidate}
            onInitiateSelectedCandidateForBackgoundProcess={handleInitiateSelectedCandidateForBackgoundProcess}
            confirmDialog={confirmDialog}
          />
        )}
        {showSidebar === false && (
          <CandidateTable
            candidates={candidates}
            SelectedRows={handelRowSelected}
            onShowSideBar={handelSidBar}
            onDocTypeChanged={handelDocTypeChanged}
            onDeleteCandidate={handelDeleteCandidate}
            onResendInitiateLink={resendInitiateLink}
            OnResendBgvLink={resentBgvLink}
            docType={docType}
          />
        )}
        {showSidebar && (
          <EmployeeProfile
            onCandidateBack={handleCandidateBack}
            selectedCandidate={selectedCandidate}
            onFetchFormData={fetchFormData}
            docType={docType}
          />
        )}
      </div>
    </>
  );
}
