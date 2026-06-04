import React, { useRef } from "react";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { DownloadResume } from "../../../services/profile/profileServices";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";

const TempTable = ({ profiles,onDelete }) => {
  const toast = useRef(null);
  const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
  const paginatorRight = <Button type="button" icon="pi pi-download" text />;

  const handleDelete = async(rowData) => {
    //const applicationCode = rowData.applicationCode;
    confirmDialog({
      message: 'Do you want to delete this record?',
      header: 'Delete Confirmation',
      icon: 'pi pi-info-circle',
      defaultFocus: 'reject',
      acceptClassName: 'p-button-danger',
      accept: async ()=>await onDelete(rowData.applicationCode)
  });
    //await onDelete(rowData.applicationCode);
  };
  const rateCard = (rowData) => {
    return formatCurrency(rowData.rateCard);
  };
  const formatCurrency = (value) => {
    return `₹${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

    // return value.toLocaleString("en-IN", {
    //   style: "currency",
    //   currency: "INR",
    // });
  };
  const actions = (rowData) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-trash"
          size="small"
          onClick={() =>handleDelete(rowData)}
          rounded
          outlined
          severity="danger actionBtn"
        />
      </React.Fragment>
    );
  };

  const downloadResume = (rowData) => {
    return (
      <span
        className="action-download "
        onClick={() => handleDownload(rowData.resume)}
        style={{ cursor: "pointer" }}
      >
        <i className="pi pi-download me-2"></i>Download
      </span>
    );
  };

  const handleDownload = async (filename) => {
    const result = await DownloadResume(filename);
    if (result == null) {
      toast.current.show({
        severity: "error",
        summary: "File not available!",
        life: 2000,
      });
      return null;
    }

    const url = window.URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename; //result.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  if (profiles?.length === 0) return <div className="">No entries found</div>;

  const TotalExperienceField = (rowData) => { return `${rowData.experience} ${rowData.experienceUnit}` }
  const RelevantExperienceField = (rowData) => { return `${rowData.relevantExperience} ${rowData.experienceUnit}` }
  const NoticePeriodField = (rowData) => { return `${rowData.noticePeriod} ${rowData.noticePeriodUnit}` }



  return (
    <>
      <Toast ref={toast} position="top-right" />
      <DataTable
        value={profiles}
        paginator
        rows={5}
        rowsPerPageOptions={[5, 10, 25, 50]}
        paginatorTemplate=" FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
        currentPageReportTemplate="{first} to {last} of {totalRecords}"
        columnResizeMode="expand"
        resizableColumns
        emptyMessage="No record found"
      >
        <Column field="fullName" header="Full Name"></Column>
        <Column field="email" header="Email"></Column>
        <Column field="phone" header="Contact"></Column>
        <Column field="location" header="Location"></Column>
        <Column body={TotalExperienceField} header="Total Exp."></Column>
        <Column
          body={RelevantExperienceField}
          header="Relevant Exp."
        ></Column>
        <Column body={NoticePeriodField} header="Notice Period"></Column>
        <Column field="rateCard" header="RateCard" body={rateCard}></Column>
        <Column field="resume" header="Resume" body={downloadResume}></Column>
        <Column body={actions} header="Actions" exportable={false}></Column>
      </DataTable>
    </>
  );
};
export default TempTable;
