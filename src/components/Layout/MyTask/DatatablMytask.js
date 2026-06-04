import React, { useState, useRef } from "react";
import { GetAllJobSummaryByRequisition } from "../../../services/dashBoard/dashBoardService";
import { useSelector } from "react-redux";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { dateConverter } from "../../../utils/commonUtils";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import AddProfile from "../AddProf/AddProfile";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";

import { GetInprogressJob } from "../../../services/task/TaskServices";
import { useNavigate } from "react-router-dom";
export default function DatatablMytask({
  data,
  isOpen,
  setIsOpen,
  setJobCode,
  setJdVisible,
  setAddProfileVisible,
  onSearch,
  onReset,
}) {
  //const dispatch = useDispatch();
  const jobRef = useRef('')
  const products = data;
  const [expandedRows, setExpandedRows] = useState(null);
  const [rowDetails, setRowDetails] = useState({});
  const [loadingRows, setLoadingRows] = useState({});
  const [selectedRow, setSelectedRow] = useState(null);
  const [filterText, setFilterText] = useState("");
  const { currentRole } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const toast = useRef(null);

  const fetchRowDetails = async (rowData) => {
    setLoadingRows((prev) => ({ ...prev, [rowData.reqCode]: true }));

    try {
      const res = await GetInprogressJob(rowData.reqCode);
      setRowDetails((prev) => ({ ...prev, [rowData.reqCode]: res }));
    } catch (error) {
      throw error;
    } finally {
      setLoadingRows((prev) => ({ ...prev, [rowData.reqCode]: false }));
    }
  };
  const handelSearch = () => {
    onSearch(jobRef.current.value)
  }
  const handelReset = () => {
    onReset()
  }
  const dataTable = (rowData) => {
    return dateConverter(rowData.requestedDate);
  };

  const onRowExpand = (event) => {
    const rowData = event.data; //reqID
    if (!rowDetails[rowData.reqCode]) {
      fetchRowDetails(rowData);
    }
    // toast.current.show({
    //   severity: "info",
    //   summary: "Product Expanded",
    //   detail: event.data.name,
    //   life: 3000,
    // });
  };

  const onRowCollapse = (event) => {
    // toast.current.show({
    //   severity: "success",
    //   summary: "Product Collapsed",
    //   detail: event.data.name,
    //   life: 3000,
    // });
  };

  //   const expandAll = () => {
  //     let _expandedRows = {};

  //     products.forEach((p) => (_expandedRows[`${p.id}`] = true));

  //     setExpandedRows(_expandedRows);
  //   };

  const collapseAll = () => {
    setExpandedRows(null);
  };
  //   const statusOrderBodyTemplate = (rowData) => {
  //     return (
  //       <Tag value={rowData.Status} severity={getOrderSeverity(rowData)}></Tag>
  //     );
  //   };n

  const acceptedByTemplate = (rowData) => {
    return rowData.acceptedBy === null ? "" : rowData.acceptedBy;
  };
  const handleVendors = (jCode) => {
    setJobCode(jCode);
    setIsOpen(!isOpen);

    //dispatch(setRowJobId(jobCode));
  };
  const handleViewJD = (jCode) => {
    setJobCode(jCode);
    setJdVisible(true);
  };

  const handleAddCandidate = (jCode) => {
    setAddProfileVisible(true);
    setJobCode(jCode);
  };
  const actionsTemplate = (rowData) => {
    return (
      <>
        {currentRole === "PMG" && (
          <Button
            label="Vendors"
            size="small"
            className="btn border rounded-1 m-2 me-2"
            onClick={() => {
              handleVendors(rowData.jobCode);
            }}
          />
        )}
        <Button
          label="View JD"
          size="small"
          className="btn border rounded-1 m-2 me-2"
          onClick={() => handleViewJD(rowData.jobCode)}
        />
        <Button
          label="Add Profiles"
          size="small"
          className="btn border rounded-1 m-2 me-2"
          onClick={() => {
            handleAddCandidate(rowData.jobCode);
            setSelectedRow(rowData);
          }}
        />
      </>
    );
  };

  const statusBodyTemplate = (rowData) => {
    return (
      <Tag value={rowData.status} severity={getProductSeverity(rowData)}></Tag>
    );
  };

  const requestedByTemplate = (rowData) => {
    return rowData.requestedBy === null ? "" : rowData.requestedBy;
  };

  const statusOrderBodyTemplate = (rowData) => {
    return (
      <Tag value={rowData.status} severity={getOrderSeverity(rowData)}></Tag>
    );
  };

  const getProductSeverity = (product) => {
    switch (product.status) {
      case "Approval Pending":
        return "pending";

      case "Approval Rejected":
        return "reject";

      case "Approval Accepted":
        return "shortlist";

      case "In progress":
        return "pending";

      case "Completed":
        return "shortlist";

      case "Closed requisition":
        return "closed";

      default:
        return null;
    }
  };

  const getOrderSeverity = (order) => {
    switch (order.status) {
      case "Approval Pending":
        return "pending";

      case "Approval Rejected":
        return "reject";

      case "Approval Accepted":
        return "shortlist";

      case "Job shared with vendor":
        return "pending";

      case "Completed":
        return "shortlist";

      case "Closed Job":
        return "closed";

      default:
        return null;
    }
  };
  const profileBodyTemplate = (rowData) => {
    const isInnerRow = !!rowData.jobCode;
    const code = isInnerRow ? rowData.jobCode : rowData.reqCode;
    const count = isInnerRow ? rowData.profiles??0 : rowData.noOfProfile??0;
    if (count === "0") return <></>;
    return (
      <Button
        label={count}
        style={{ cursor: "pointer" }}
        onClick={(e) => {
          return (
            count > 0 && redirectToProfileMaster(code, isInnerRow)
          );
        }}
        outlined
        rounded
        text
        tooltip={count > 0 && "click to see profiles"}
        tooltipOptions={{ position: "top" }}
        disabled={count === 0 && true}
        ></Button>
      );
  };
  const redirectToProfileMaster = (code, isInnerRow) => {
    const filter = new URLSearchParams(
      isInnerRow 
        ? { jobCode: code }
        : { reqCode: code }
    );
    navigate(`/profile?${filter.toString()}`);
  };
  const header = (
    <div className="d-flex align-items-center justify-content-between py-2">
      <div className="col-md-6">
        <div className="row align-items-center justify-content-start ">
          <div className="col-md-4 d-flex flex-column">
            {/* <Dropdown
              value={req}
              onChange={(e) => {
                setReq(e.target.value);
              }}
              options={reqOptions}
              filter
              optionLabel="title"
              placeholder="Select Requition"
            /> */}
          </div>

          <div className="col-auto d-flex flex-column ">
            <button type="button" className="btn btn-dark rounded-1">
              Search
            </button>
          </div>
          <div className="col-auto d-flex flex-column ">
            <button type="button" className="btn btn-dark rounded-1">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const rowExpansionTemplate = (data) => {
    if (loadingRows[data.reqCode]) {
      return <div className="p-3">Loading details...</div>;
    }

    const details = rowDetails[data.reqCode];

    return (
      <div className="p-1 smallTbl">
        <DataTable
          small="true"
          value={details}
          dataKey="jobCode"
          emptyMessage="No record found"
        >
          <Column field="jobCode" header="Job Code"></Column>
          <Column field="jobTitle" header="JobTitle"></Column>
          <Column field="shiftName" header="Shift"></Column>
          <Column field="designation" header="Designation"></Column>
          <Column field="postions" header="Positions"></Column>
          <Column field="closed" header="Closed"></Column>
          <Column field="requestType" header="RequestType"></Column>
          <Column 
            field="profiles"
            header="Profiles"
            body={profileBodyTemplate} 
          ></Column>
          <Column
            field="status"
            header="Status"
            body={statusOrderBodyTemplate}
          ></Column>
          <Column body={actionsTemplate}></Column>
        </DataTable>
      </div>
    );
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="container-fluid">
        <div className="row h-100">
          <div className="col-sm-12 col-xl-12">
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="row align-items-end gx-2">
                  <div className="col-md col-6  border-md-start">
                    <div className="input-group my-2 my-md-0">
                      <input
                        ref={jobRef}
                        type="text"
                        className="form-control no-focus"
                        placeholder="Search by Job Code"
                      />
                       <div className="ms-1">

                      <button type="button" className="btn btn-dark rounded-1" onClick={handelSearch}>
                        Search
                      </button>
                      </div>
                      <div className="ms-1">

                      <button type="button" className="btn btn-dark rounded-1" onClick={handelReset}>
                        Reset
                        </button>
                        </div>

                    </div>

                  </div>
                  <div className="col-md col-6  border-md-start">
                    <div className="input-group my-2 my-md-0">
                      <input
                        type="text"
                        className="form-control no-focus"
                        placeholder="Search by Req Code  |  Title  |  Department  |   ProjectName | Requested By | Status"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                      />
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row mt-3">
          <div className="col-sm-12">
            <DataTable
              value={products}
              resizableColumns
              expandedRows={expandedRows}
              onRowToggle={(e) => setExpandedRows(e.data)}
              onRowExpand={onRowExpand}
              onRowCollapse={onRowCollapse}
              rowExpansionTemplate={rowExpansionTemplate}
              dataKey="reqCode"
              className="p-datatable  myTask"
              normal="true"
              paginator
              globalFilter={filterText}
              rows={10}
              rowsPerPageOptions={[5, 10, 25]}
              scrollable
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
              currentPageReportTemplate="Showing {first} to {last} of {totalRecords} Tasks"
              emptyMessage="No record found"
            >
              <Column expander style={{ width: "50px" }} />
              <Column field="reqCode" header="Req Code" />
              <Column field="peNumber" header="PE Number" />
              <Column field="requitionTitle" header="Title" />
              <Column field="department" header="Department" />
              <Column field="projectName" header="Project Name" />
              <Column field="totalPositions" header="Total Position" />
              <Column
                field="requestedBy"
                header="Requested By"
                body={requestedByTemplate}
              />
              <Column
                field="requestedDate"
                header="Requested Date"
                body={dataTable}
              />
              {/* <Column
                field="acceptedDate"
                header="Accepted Date"
                body={dataTable}
              /> */}
              <Column
                field="status"
                header="Status"
                body={statusBodyTemplate}
              />
            </DataTable>
          </div>
        </div>
      </div>
    </>
  );
}
