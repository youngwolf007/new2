import React, { useEffect, useRef, useState } from "react";
import CandidateToolbar from "./CandidateToolbar";
import BgvVendorTable from "./BgvVendorTable";
import { UploadCandidateExcel } from "../../../services/HR/CandidateService";
import "./styles/employeeTable.css";
import Loader from "../../Loader";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { GetAllVendorCandidates } from "../../../services/bgvVendor/bgvService";
import EmployeeProfile from "./BgvEmpDetails/EmployeeProfile";
import { GetFormDataInfoByCandId } from "../../../services/piForm/piFormService";
export default function BgvEntry() {
  const [candidates, setCandidates] = useState([]);
  const [showLoader, setShowLoader] = useState(false);
  const [data, setData] = useState([]);
  const [isError, setIsError] = useState(false);
  const [selectedIds, setSelectedIds] = useState("");
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [docType, setDocType] = useState(3);
  const [backData, setBackData] = useState(false);
  const [showView, setShowView] = useState(false);
  const [refreshGrid, setRefreshGrid] = useState(false);

  useEffect(() => {
    GetAllVendorCandidates(docType).then((data) => setCandidates(data));
  }, [showLoader, docType, backData, refreshGrid]);

  const handleRefresh = () => {
    setRefreshGrid((prev) => !prev); // toggle to trigger reload
  };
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
        "All",
        selectedCandidate
      );
      return data;
    } catch (error) {
      console.error("Error fetching form data:", error);
      return [];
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
          <BgvVendorTable
            candidates={candidates}
            SelectedRows={handelRowSelected}
            onShowSideBar={handelSidBar}
            onDocTypeChanged={handelDocTypeChanged}
            docType={docType}
            toast={toast}
            handleRefresh={handleRefresh}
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
