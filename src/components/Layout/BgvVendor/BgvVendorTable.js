
import React, { useMemo, useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import { Tooltip } from "primereact/tooltip";
import { RadioButton } from "primereact/radiobutton";
import { confirmDialog } from "primereact/confirmdialog";
import { Link } from "react-router-dom";
import UploadReports from "./BgvProcess/UploadReports";
import { getAllFileByCandidateID } from "../../../services/bgvVendor/bgvService";
import { Alert } from "react-bootstrap";

const ROWS_PER_PAGE = 10;

const BgvVendorTable = ({
  candidates,
  SelectedRows,
  onShowSideBar,
  onDocTypeChanged,
  docType,
  toast,
  handleRefresh
}) => {
  const [selection, setSelection] = useState([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const listType = [
    { name: "Pending", code: 0 },
    { name: "Pre Offer", code: 1 },
    { name: "Post Offer", code: 2 },
    { name: "BGV Process", code: 3 },
  ];
  const [selectedType, setSelectedType] = useState(listType[3]);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return candidates;
    return candidates?.filter((emp) =>
      Object.values(emp).some((v) =>
        String(v ?? "")
          .toLowerCase()
          .includes(q)
      )
    );
  }, [candidates, search]);

  const total = filtered?.length;
  const totalPages = Math.max(1, Math.ceil(total / ROWS_PER_PAGE));
  const start = (page - 1) * ROWS_PER_PAGE;
  const end = Math.min(start + ROWS_PER_PAGE, total);

  const pageSlice = filtered?.slice(start, end);
  const op = useRef(null);
  useEffect(() => {
    if (page > totalPages) setPage(1);
  }, [totalPages, page]);
  useEffect(() => {
    SelectedRows(selection);
  }, [selection]);
  const statusBody = (row) => {
    const val = (row.status || "").toLowerCase();
    const cls =
      val === "Pending"
        ? "status-inprogress"
        : val === "na"
          ? "status-na"
          : "status-default";
    return <span className={`status-badge ${cls}`}>{row.status}</span>;
  };
  const handelCandidateDetail = (candidateID) => {
    onShowSideBar({ isVisible: true, CandidateID: candidateID });
  };
  const [uploadReportVisible, setUploadReportVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const handleDownloadZip = async (candidateID, fullname) => {
    try {
      const blob = await getAllFileByCandidateID(candidateID);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = generateFileName(fullname);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading zip:", error);
    }
  };
  const generateFileName = (fullname) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const dateTime = `${day}${month}${year}${hours}${minutes}`;
    const safeName = fullname.trim().replace(/\s+/g, "_");
    return `${safeName}_Documents_${dateTime}.zip`;
  };



  const actionBodyTemplate = (rowData) => {
    return (
      <div className="d-flex gap-2">
        <button
          className="px-3 btn btn-sm btn-outline-primary"
          tooltip="View"
          title="View"
          onClick={() => handelCandidateDetail(rowData.candidateID)}
        >
          View
        </button>
        <button
          className="px-3 btn btn-sm btn-outline-primary d-flex"
          tooltip="Documents"
          title="Documents" onClick={() => handleDownloadZip(rowData.candidateID, rowData.fullName)}
        >
          <i className="pi pi-download me-2"></i>   Documents
        </button>

        {rowData.status === "BGV Process" &&
          <button
            className="px-3 btn btn-sm btn-outline-primary"
            tooltip="Upload"
            title="Upload"
            onClick={() => {
              setSelectedEmployee(rowData);
              setUploadReportVisible(true);
            }}
          >
            Upload
          </button>}

      </div>
    );

  }
  const manageTitle = (rowData) => {
    const title = rowData.jobTitle;
    const displayText = title.length > 30 ? title.slice(0, 30) + "..." : title;
    return (
      <>
        {" "}
        <Tooltip target=".custome" />{" "}
        <span
          data-pr-tooltip={title}
          data-pr-position="top"
          className="custome"
        >
          {displayText}
        </span>
      </>
    );
  };
  const headerTemplate = (
    <div className="table-footer">
      <div className="row justify-content-between w-100">
        <div className="col-auto">
          <div className="footer-left">
            {total === 0 ? "0–0 of 0" : `${start + 1}–${end} of ${total}`}
            <span className="display-count ms-3">Display {total} Results</span>
          </div>
        </div>
        <div className="col-auto d-flex align-items-center">
          <div className="footer-right">
            <span className="p-input-icon-right footer-search">
              <i className="pi pi-search" />
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
              />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <>

      <DataTable
        value={pageSlice || []}
        className="custom-datatable p-datatable-sm"
        showGridlines
        responsiveLayout="scroll"
        dataKey="candidateID"
        selection={selection}
        onSelectionChange={(e) => {
          setSelection(e.value);
        }}
        header={headerTemplate}
        paginator
        rows={10}
      >
        <Column field="fullName" header="Full Name" sortable />
        <Column field="email" header="Email" />
        <Column field="contact" header="Contact" />
        <Column body={manageTitle} field="jobTitle" header="Job Title" sortable />
        <Column field="designation" header="Designation" sortable />
        <Column field="department" header="Department" sortable />
        <Column field="workLocation" header="Work Location" sortable />
        <Column field="employeeType" header="Employee Type" sortable />
        <Column header="Status" body={statusBody} field="status" sortable />
        <Column header="Action  " body={actionBodyTemplate} />
      </DataTable>
      <UploadReports
        visible={uploadReportVisible}
        onHide={() => setUploadReportVisible(false)}
        employeeData={selectedEmployee}
        uploadType={false}
        toast={toast}
        handleRefresh={handleRefresh}
      /></>
  );
};

export default BgvVendorTable;
