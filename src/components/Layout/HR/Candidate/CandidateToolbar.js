import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import InitiateLinkModal from "./InitiateLinkModal";
import { Sidebar } from "primereact/sidebar";
import EmployeeDocSidebar from "./CandidateDocSidebar";
import UploadExcelModal from "./UploadExcelModal";
import { Toast } from "primereact/toast";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  GetAllCandidates,
  DownLoadCandidateExcel,
} from "../../../../services/HR/CandidateService";
import { Prev } from "react-bootstrap/esm/PageItem";
import EmployeeProfile from "../../EmpDetails/EmployeeProfile";
import AssignVendor from "./BgvProcess/AssignVendor";
const CandidateToolbar = ({
  onFileUpload,
  selectedIds,
  isError,
  data,
  showSidebar,
  onHideBar,
  selectedCandidate,
  docType,
  candidates,
  onInitiateSelectedCandidate,
  onInitiateSelectedCandidateForBackgoundProcess,
  confirmDialog,
}) => {
  const toast = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const handleDownloadsTemplate = async (e) => {
    try {
      e.preventDefault();
      await DownLoadCandidateExcel();
    } catch (error) {
      console.error("Error loading file:", error);
      // Return null to indicate failure
      return null;
    }
  };
  const handelInitilate = () => {
    if (!selectedIds) {
      toast.current.show({
        severity: "error",
        summary: "Warning",
        detail: "Please select atleast one candidate from list !",
        life: 3000,
      });
    } else setShowModal(true);
  };
  const handelInitiateBgv = () => {
    if (!selectedIds) {
      toast.current.show({
        severity: "error",
        summary: "Warning",
        detail: "Please select atleast one candidate from list !",
        life: 3000,
      });
    } else setShowAssignVendor(true)
  };

  const DownloadCandidateList = async () => {
    const CandidateData = await GetAllCandidates(docType);
    const filterData = CandidateData?.map((item) => ({
      Company: item.companyName,
      "Full Name": item.fullName,
      Contact: item.contact,
      Email: item.email,
      Designation: item.designation,
      "Job Title": item.jobTitle,
      Department: item.department,
      "Work Location": item.workLocation,
      "Employee Type": item.employeeType,
      Status: item.status,
    }));
    // 1. Convert JSON array to worksheet
    const worksheet = XLSX.utils.json_to_sheet(filterData);

    // 2. Create workbook and append worksheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    // 3. Write workbook to binary array
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // 4. Create Blob and trigger download
    const fileData = new Blob([excelBuffer], {
      type: "application/octet-stream",
    });
    saveAs(fileData, "CandidateList.xlsx");
  };
  const handleOpenModel = () => {
    data.errorMessages = "";
    setModalKey((prev) => prev + 1);
    setShowUploadModal(true);
  };
  const [showAssignVendor, setShowAssignVendor] = useState(false);
  return (
    <>
      <Toast ref={toast} />
      <div className="employee-toolbar">
        <div className="toolbar-left">
          <h3 className="employee-title">Candidate List</h3>
        </div>

        <div className="toolbar-right">
          {docType === 0 &&
            <a
              style={{ cursor: "pointer" }}
              onClick={handleDownloadsTemplate}
              download="UploadCandidateSample.xlsx"
              className="download-link me-2"
            >
              <i className="pi pi-download me-1"></i>Download Template
            </a>}
          {
            docType === 0 &&
            <button
              className="px-3 btn btn-dark toolbar-btn"
              onClick={handleOpenModel}
            >
              Upload Excel
            </button>
          }
          <button
            className="px-3 btn btn-dark toolbar-btn"
            onClick={DownloadCandidateList}
          >
            Exports
          </button>
          {(candidates.length > 0 && (docType === 0 || docType === 1)) && (
            <button
              className="px-3 btn btn-outline-dark toolbar-btn"
              onClick={handelInitilate}
            >
              Initiate Link
            </button>
          )}
          {(docType === 2 || docType === 3) &&
            (<button
              className="px-3 btn btn-outline-dark toolbar-btn"
              onClick={handelInitiateBgv}
            // onClick={() => setShowAssignVendor(true)}
            >
              BGV Process
            </button>)}


        </div>

        {/* Modal */}
        <InitiateLinkModal
          visible={showModal}
          onHide={() => setShowModal(false)}
          selectedIds={selectedIds}
          onInitiateSelectedCandidate={onInitiateSelectedCandidate}
        />
        {/* Assign Vendor Dialog */}
        <AssignVendor
          visible={showAssignVendor}
          onHide={() => setShowAssignVendor(false)}
          selectedIds={selectedIds}
          onInitiateSelectedCandidateForBackgoundProcess={onInitiateSelectedCandidateForBackgoundProcess}
          toast={toast}
        />
        {showUploadModal && (
          <UploadExcelModal
            key={setModalKey}
            visible={showUploadModal}
            onHide={() => setShowUploadModal(false)}
            onFileUpload={onFileUpload}
            isError={isError}
            data={data}
          />
        )}

        {/* <Sidebar
                    visible={showSidebar}
                    position="bottom"
                    style={{ height: "90vh" }}
                    onHide={onHideBar}
                    className="employee-doc-sidebar-wrapper"
                >
<EmployeeProfile/>
                    <EmployeeDocSidebar selectedCandidate={selectedCandidate} toast={toast} confirmDialog={confirmDialog} docType={docType} candidates={candidates} />
                </Sidebar> */}
      </div>
    </>
  );
};

export default CandidateToolbar;
