// EmployeeTable.js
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
import { getAllReportDownloadFileByHR } from "../../../../services/HR/CandidateService";
const ROWS_PER_PAGE = 10;

const CandidateTable = ({
  candidates,
  SelectedRows,
  onShowSideBar,
  onDocTypeChanged,
  onDeleteCandidate,
  onResendInitiateLink,
  OnResendBgvLink,
  docType,
}) => {
  // selection (checkboxes)
  const [selection, setSelection] = useState([]);
  // footer controls
  const [page, setPage] = useState(1); // 1-based
  const [search, setSearch] = useState("");

  const listType = [
    { name: "Pending", code: 0 },
    { name: "Pre Offer", code: 1 },
    { name: "Post Offer", code: 2 },
    { name: "BGV Process", code: 3 },
  ];
  const [selectedType, setSelectedType] = useState(listType[0]);
  useEffect(() => {
    if (docType > 0) setSelectedType(listType[docType]);
  }, [docType]);

  // filter by search across all fields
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

  const handleHRCandidateReportDownloadZip = async (candidateID, fullname) => {
    try {
      const blob = await getAllReportDownloadFileByHR(candidateID);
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
    return `${safeName}_Report_${dateTime}.zip`;
  };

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
  // status cell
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
  const handelBgvResendReopenDetail = (candidateID) => {
    OnResendBgvLink(candidateID)

  }
  const handelCandidateDetail = (candidateID) => {
    onShowSideBar({ isVisible: true, CandidateID: candidateID });
  };
  const handelCandidateDelete = (candidateId) => {
    onDeleteCandidate(candidateId);
  };
  const handleResendInitialteLink = (candidateId) => {
    onResendInitiateLink(candidateId);
  };
  const handelDocTypeChange = (e) => {
    setSelectedType(e.value);
    onDocTypeChanged(e.value);
  };
  const [uploadReportVisible, setUploadReportVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  //action cell
  const actionBody = (rowData) => {
    return <>
      {docType != 3 && selectedType.code === 2 && rowData.status != "Accepted" ? (
        <>
          <i
            className="pi pi-pencil action-icon"
            title="Form View"
            onClick={() => handelCandidateDetail(rowData.candidateID)}
          />
          <i
            className="pi pi-bell ms-2"
            title="Reminder Email"
            onClick={() => handleResendInitialteLink(rowData.candidateID)}
          />
          <i
            className="pi pi-trash action-icon ms-2"
            onClick={() => handelCandidateDelete(rowData.candidateID)}
          />
        </>
      ) : docType != 3 && selectedType.code === 2 && rowData.status === "Accepted" ? (
        <i
          className="pi pi-pencil action-icon"
          title="Form View"
          onClick={() => handelCandidateDetail(rowData.candidateID)}
        />
      ) : selectedType.code != 3 && selectedType.code == 1 && rowData.status == "Accepted" ? (
        <i
          className="pi pi-pencil action-icon"
          title="Form View"
          onClick={() => handelCandidateDetail(rowData.candidateID)}
        />
      ) : selectedType.code != 3 && selectedType.code == 1 &&
        rowData.status !== "Pending" &&
        rowData.status !== "Initiated" ? (
        <>
          <i
            className="pi pi-pencil action-icon"
            title="Form View"
            onClick={() => handelCandidateDetail(rowData.candidateID)}
          />{" "}
          <i
            className="pi pi-bell ms-2"
            title="Reminder Email"
            onClick={() => handleResendInitialteLink(rowData.candidateID)}
          />{" "}
        </>
      ) : docType != 3 && rowData.status !== "Pending" ? (
        <>
          <i
            className="pi pi-trash action-icon"
            onClick={() => handelCandidateDelete(rowData.candidateID)}
          />
          <i
            className="pi pi-bell ms-2"
            title="Reminder Email"
            onClick={() => handleResendInitialteLink(rowData.candidateID)}
          />
        </>
      ) : docType != 3 ? (
        <i
          className="pi pi-trash action-icon"
          onClick={() => handelCandidateDelete(rowData.candidateID)}
        />
      ) : (docType === 3 &&
        <>
          <Button icon="pi pi-pencil" className="me-2 actionBtn" rounded outlined aria-label="From View" onClick={() => handelCandidateDetail(rowData.candidateID)} />
          <Button icon="pi pi-bell" className="me-2 actionBtn" rounded outlined aria-label="Re-Document" title="Send to vendor to upload Re-Document" onClick={() => handelBgvResendReopenDetail(rowData.candidateID)} />
          {(rowData.status === "BGV Pass" || rowData.status === "BGV Fail") && <Button icon="pi pi-download" className="actionBtn" rounded outlined aria-label="Report DownLoad" onClick={() => handleHRCandidateReportDownloadZip(rowData.candidateID, rowData.fullName)} />}

        </>


      )}






    </>
  };

  // <div className="d-flex gap-2 d-none">
  //                   <button
  //                       className="px-3 btn btn-sm btn-outline-primary"
  //                       tooltip="View"
  //                       title="View"
  //                   >
  //                       View
  //                   </button>
  //                   <button
  //                       className="px-3 btn btn-sm btn-outline-primary"
  //                       tooltip="Documents"
  //                       title="Documents"
  //                   >
  //                       <i className="pi pi-download me-2"></i>   Documents
  //                   </button>
  //                   <button
  //                       className="px-3 btn btn-sm btn-outline-primary"
  //                       tooltip="Upload"
  //                       title="Upload"
  //                       onClick={() => {
  //                           setSelectedEmployee(rowData);
  //                           setUploadReportVisible(true);
  //                       }}
  //                   >
  //                       Upload
  //                   </button>
  //               </div>
  // action cell
  // const actionBody = (rowData) => {
  //     return rowData.status !== 'Pending' ? (<><i className="pi pi-pencil action-icon" title='Form View' onClick={() => handelCandidateDetail(rowData.candidateID)} /> <i className="pi pi-bell ms-2" title="Reminder Email" onClick={() => handleResendInitialteLink(rowData.candidateID)} /> </>) : (
  //         <i className="pi pi-trash action-icon" onClick={() => handelCandidateDelete(rowData.candidateID)} />
  //     );
  // }

  // Reminder body

  // Manage Title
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
  // custom footer (exact design)
  const headerTemplate = (
    <div className="table-footer">
      <div className="row justify-content-between w-100">
        <div className="col-auto">
          {/* LEFT: 1–10 of N */}
          <div className="footer-left">
            {total === 0 ? "0–0 of 0" : `${start + 1}–${end} of ${total}`}
            {/* Display N Results */}
            <span className="display-count ms-3">Display {total} Results</span>
          </div>
        </div>
        <div className="col-auto d-flex align-items-center">
          <div className="d-flex align-items-center">
            {
              listType.map((item, index) => (
                <div
                  className="footer-left d-flex align-items-center me-3"
                  key={index}
                >
                  <RadioButton
                    inputId={item.code}
                    name="type"
                    value={item}
                    onChange={handelDocTypeChange}
                    checked={selectedType?.code === item.code}
                  />
                  <label htmlFor={item.code} className="ms-1">
                    {item.name}
                  </label>
                </div>
              ))}
          </div>
          {/* RIGHT: Prev | pages | Next  +  Display N Results  +  Search (icon inside, right)  +  Filter icon */}
          <div className="footer-right">
            {/* search with right icon inside */}
            <span className="p-input-icon-right footer-search">
              <i className="pi pi-search" />
              <InputText
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
              />
            </span>
            {/* filter icon button */}
            {/* <Button icon="pi pi-sliders-h" className="filter-icon-btn" onClick={(e) => op.current.toggle(e)}></Button >

<OverlayPanel ref={op} className='w-70'>
    <h5 className="mb-3">Advanced Search Filter</h5>

</OverlayPanel> */}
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
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        {/* <Column field="companyName" header="Company" sortable /> */}
        <Column field="fullName" header="Full Name" sortable />

        <Column field="email" header="Email" />
        <Column field="contact" header="Contact" />
        <Column body={manageTitle} field="jobTitle" header="Job Title" sortable />
        {selectedType.code !== 3 && (
          <Column field="designation" header="Designation" sortable />
        )}
        <Column field="department" header="Department" sortable />
        <Column field="workLocation" header="Work Location" sortable />
        <Column field="employeeType" header="Employee Type" sortable />
        {selectedType.code !== 0 && selectedType.code !== 3 && (
          <Column field="percentageDone" header="% Done" sortable />
        )}
        {selectedType.code === 3 && (
          <Column field="shortVendorName" header="Assign Vendor" sortable />
        )}

        <Column header="Status" body={statusBody} field="status" sortable />
        <Column header="Action  " body={actionBody} />
      </DataTable>
      <UploadReports
        visible={uploadReportVisible}
        onHide={() => setUploadReportVisible(false)}
        employeeData={selectedEmployee}
      /></>
  );
};

export default CandidateTable;
