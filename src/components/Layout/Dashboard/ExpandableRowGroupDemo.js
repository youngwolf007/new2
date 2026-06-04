import React, { useState, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector } from "react-redux";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { dateConverter } from "../../../utils/commonUtils";
import { GetAllJobSummaryByRequisition } from "../../../services/dashBoard/dashBoardService";
import { useNavigate } from "react-router-dom";

export default function ExpandableRowGroupDemo({ filterText }) {
  const toast = useRef(null);
  const role = useSelector((state) => state.auth.currentRole);
  const navigate = useNavigate();

  const products = useSelector((state) => state.dashBoard.products);
  const [expandedRows, setExpandedRows] = useState(null);
  const [rowDetails, setRowDetails] = useState({});
  const [loadingRows, setLoadingRows] = useState({});

  const allowedRoles = ["Admin", "PM"];

  const fetchRowDetails = async (rowData) => {
    setLoadingRows((prev) => ({ ...prev, [rowData.reqCode]: true }));

    try {
      const res = await GetAllJobSummaryByRequisition(rowData.reqCode);
      setRowDetails((prev) => ({ ...prev, [rowData.reqCode]: res }));
    } catch (error) {
      throw error;
    } finally {
      setLoadingRows((prev) => ({ ...prev, [rowData.reqCode]: false }));
    }
  };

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

  // const xpandAll = () => {
  //   let _expandedRows = {};

  //   products.forEach((p) => (_expandedRows[`${p.id}`] = true));

  //   setExpandedRows(_expandedRows);
  // };

  // const collapseAll = () => {
  //   setExpandedRows(null);
  // };
  // const statusOrderBodyTemplate = (rowData) => {
  //   return (
  //     <Tag value={rowData.status} severity={getOrderSeverity(rowData)}></Tag>
  //   );
  // };

  // const searchBodyTemplate = () => {
  //   return (
  //     <a href="#" class="btn btn-sm btn-light innerBtn">
  //       View Details
  //     </a>
  //   );
  // };

  const statusBodyTemplate = (rowData) => {
    return (
      <Tag value={rowData.status} severity={getProductSeverity(rowData)}></Tag>
    );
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

  const requestedByTemplate = (rowData) => {
    return rowData.requestedBy === null ? "" : rowData.requestedBy;
  };

  const rowExpansionTemplate = (data) => {
    if (loadingRows[data.reqCode]) {
      return <div className="p-3">Loading details...</div>;
    }

    const details = rowDetails[data.reqCode];

    return (
      <div className="p-1 smallTbl">
        <DataTable small value={details} emptyMessage="No record found">
          <Column field="jobCode" header="Job Code"></Column>
          <Column field="jobTitle" header="JobTitle"></Column>
          <Column field="designation" header="Designation"></Column>
           <Column field="shiftName" header="Shift"></Column>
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
        </DataTable>
      </div>
    );
  };

  return (
    <div className="card">
      <Toast ref={toast} />
      <DataTable
        value={products}
        resizableColumns
        expandedRows={expandedRows}
        onRowToggle={(e) => setExpandedRows(e.data)}
        onRowExpand={onRowExpand}
        onRowCollapse={onRowCollapse}
        rowExpansionTemplate={rowExpansionTemplate}
        dataKey="reqCode"
        className="p-datatable"
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25]}
        scrollable
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} Requisitions"
        globalFilter={filterText}
        emptyMessage="No record found"
      >
        <Column expander style={{ width: "50px" }} />
        <Column field="reqCode" header="Requisition Code" />
        <Column field="requitionTitle" header="Title" />
        <Column field="peNumber" header="PE Number" />
        {allowedRoles.includes(role) && (
          <Column field="employeeType" header="Employee Type" />
        )}
        <Column field="department" header="Department" />
        <Column field="projectName" header="Project Name" />
        <Column field="totalPositions" header="Total Positions" />
        <Column field="noOfProfile" header="Profile(s) Recieved" body={profileBodyTemplate} />
        <Column field="tatDays" header="TAT (Days)" />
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
        <Column field="status" header="Status" body={statusBodyTemplate} />
      </DataTable>
    </div>
  );
}
