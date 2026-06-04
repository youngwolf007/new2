import React, { useState, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector } from "react-redux";
import { Toast } from "primereact/toast";
import JD from "../../JD";
import AddProfile from "../../Add-Profiles/AddProfile";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

export default function ExpandableRowGroupDemo({ filterText }) {
  const jobList = useSelector((state) => state.vendorDashboard.JobList);
  const [jobCode, setJobCode] = useState("");
  const [jdVisible, setJdVisible] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const toast = useRef(null);
  const handleViewJD = (jCode) => {
    setJobCode(jCode);
    setJdVisible(true);
  };
  const handleAddCandidate = (jCode) => {
    setIsVisible(true);
    setJobCode(jCode);
  };
  const actionsTemplate = (rowData) => {
   
    return (
      <>
        <Button
          label="View JD"
          size="small"
          severity="help"
          className="me-2"
          onClick={() => handleViewJD(rowData.jobCode)}
        />
        {rowData?.status === "In Progress" &&
          (<Button
            label="Add Profiles"
            size="small"
            severity="help"
            className="me-2"
            onClick={() => {
              handleAddCandidate(rowData.jobCode);
            }}

          />)
        }
      </>
    );
  };
  const CardHeader = () => {
    return (
      <span className="text-muted">
        Add Profile For - <strong className="jobName">{jobCode}</strong>
      </span>
    );
  };
  return (
    <>
      <div className="card">
        <Toast ref={toast} />
        <DataTable
          value={jobList}
          resizableColumns
          className="p-datatable "
          normal
          paginator
          rows={5}
          emptyMessage="No record found"
          globalFilter={filterText}
        >
          <Column field="jobCode" header="Job Code" />
          <Column field="jobTitle" header="Job title" sorable />
          <Column field="designation" header="Designation" />
          <Column field="location" header="Location" /><Column field="postions" header="Positions" />
          {/* <Column field="primarySkill" header="Primary Skill" /> */}
          <Column field="totalProfiles" header="Profiles" />
          <Column field="status" header="Status" />
          <Column body={actionsTemplate}></Column>
        </DataTable>
      </div>
      <JD jobCode={jobCode} jdVisible={jdVisible} setJdVisible={setJdVisible} />
      {/* <Dialog
        visible={isVisible}
        modal
        header={CardHeader}
        maximizable
        style={{ width: "80vw" }}
        onHide={() => {
          setIsVisible(false);
        }}
      > */}
      <AddProfile jobcode={jobCode} isVisible={isVisible} setIsVisible={setIsVisible} />
      {/* </Dialog> */}
    </>
  );
}
