import React from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tag } from "primereact/tag";
import { Card } from "primereact/card";
import { Tooltip } from "primereact/tooltip";
export default function RequisitionTable({ data }) {
  // const data = [
  //     {
  //         id: 'RQID00001',
  //         skill: '.Net, SQL, DB',
  //         project: 'SmartDost',
  //         pos: 3,
  //         status: 'Pending',
  //         date: '11-09-2024',
  //         by: 'Akash Kumar',
  //         accDate: '16-09-2024'
  //     },
  //     {
  //         id: 'RQID00002',
  //         skill: 'React, JavaScript, CSS',
  //         project: 'EcoTracker',
  //         pos: 2,
  //         status: 'Closed',
  //         date: '15-09-2024',
  //         by: 'Priya Sharma',
  //         accDate: '18-09-2024'
  //     },
  //     {
  //         id: 'RQID00003',
  //         skill: 'Python, Django, AWS',
  //         project: 'DataFlow',
  //         pos: 5,
  //         status: 'Pending',
  //         date: '20-09-2024',
  //         by: 'Rahul Verma',
  //         accDate: '25-09-2024'
  //     },
  //     {
  //         id: 'RQID00004',
  //         skill: 'Java, Spring, Microservices',
  //         project: 'CloudSync',
  //         pos: 4,
  //         status: 'Closed',
  //         date: '22-09-2024',
  //         by: 'Neha Patel',
  //         accDate: '24-09-2024'
  //     },
  //     {
  //         id: 'RQID00005',
  //         skill: 'UI/UX, Figma, Adobe XD',
  //         project: 'DesignHub',
  //         pos: 1,
  //         status: 'Pending',
  //         date: '25-09-2024',
  //         by: 'Sanjay Rao',
  //         accDate: '30-09-2024'
  //     }
  // ];

  const statusTemplate = (row) => (
    <Tag
      value={row.status}
      severity={row.status === "Pending" ? "warning" : "closed"}
    />
  );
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
  return (
    <Card className="chart-card p-0 table-card">
      <DataTable value={data} paginator rows={10}>
        {/* <Column field="companyName" header="Company" sortable /> */}
        <Column field="fullName" header="Full Name" sortable />

        <Column field="email" header="Email" />
        <Column field="contact" header="Contact" />
        <Column
          body={manageTitle}
          field="jobTitle"
          header="Job Title"
          sortable
        />
        <Column field="designation" header="Designation" sortable />

        <Column field="department" header="Department" sortable />
        <Column field="workLocation" header="Work Location" sortable />
        <Column field="employeeType" header="Employee Type" sortable />
        <Column field="percentageDone" header="% Done" sortable />

        <Column header="Status" body={statusBody} field="status" sortable />
      </DataTable>
    </Card>
  );
}
