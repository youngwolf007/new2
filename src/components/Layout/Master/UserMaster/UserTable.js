import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { IconField } from "primereact/iconfield";
import { Dialog } from "primereact/dialog";
import { headerElement } from "../../../../utils/commonUtils";
import { InputIcon } from "primereact/inputicon";
import EditUser from "./EditUser";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import {
  GetAllUsers,
  DeleteEmployeeUsers,
  DeleteVendorUsers,
} from "../../../../services/master/userMaster/userMasterServices";
const UserTable = ({ setReRenderKey, eType }) => {
  const [users, setUsers] = useState(null);
  const [globalFilter, setGlobalFilter] = useState(null);
  const toast = useRef(null);

  const [viewModal, setViewModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [eType]);

  const fetchUsers = () => {
    GetAllUsers(eType.id).then((data) => {
      setUsers(data);

    });
  };

  const isActiveBodyTemplate = (rowData) => {
    return <>{rowData.isActive == 0 ? <span>No</span> : <span>Yes</span>}</>;
  };

  const isLockedBodyTemplate = (rowData) => {
    return (
      <>
        {rowData.isLocked == 0 || rowData.isLocked == null ? (
          <span>No</span>
        ) : (
          <span>Yes</span>
        )}
      </>
    );
  };

  const actionBodyTemplate = (rowData) => {
    return (
      <>
        <Button
          icon="pi pi-pencil"
          rounded
          outlined
          className="me-2 actionBtn"
          onClick={() => handelEdit(rowData)}
        />
        <Button
          icon="pi pi-trash"
          rounded
          outlined
          severity="danger"
          className="actionBtn"
          onClick={() => confirm(rowData)}
        />
      </>
    );
  };

  const handelEdit = (rowData) => {
    setSelectedRow(rowData);
    setViewModal(true);
  };

  const header = (
    <div className="row align-items-center justify-content-end">
      <div className="col-6">Users</div>
      <div className="col-6 text-end d-flex justify-content-end">
        <IconField iconPosition="left" className="d-flex">
          <InputIcon className="pi pi-search" />
          <InputText
            type="search"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search..."
          />
        </IconField>
      </div>
    </div>
  );
  const handelDelete = async (rowData) => {
    let res;
    if (eType.title === "Employee")
      res = await DeleteEmployeeUsers({ knoxID: rowData?.knoxID.trim() });
    else if (eType.title === "Vendor") {
      res = await DeleteVendorUsers({ email: rowData?.email.trim() });
    }

    if (res) {
      fetchUsers();
      toast.current.show({
        severity: "success",
        summary: "Confirmed",
        detail: res,
        life: 3000,
      });
    } else {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Something went wrong!",
        life: 3000,
      });
    }
  };
  const reject = () => {
    toast.current.show({
      severity: "warn",
      summary: "Rejected",
      detail: "You have rejected",
      life: 3000,
    });
  };

  const confirm = (rowData) => {
    confirmDialog({
      message: "Do you want to delete this record?",
      header: "Delete Confirmation",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept: (e) => handelDelete(rowData),
      reject,
    });
  };
  return (
    <>
      <Toast ref={toast} position="top-right" />
      <div>
        <DataTable
          value={users}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
          globalFilter={globalFilter}
          header={header}
          className="p-datatable "
          normal
          scrollable
          emptyMessage="No record found"
        >
          {/* EMPLOYEE PART */}

          {eType.title === "Employee" && (
            <Column
              field="name"
              header="Name"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {eType.title === "Employee" && (
            <Column
              field="knoxID"
              header="Knox ID"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {eType.title === "Employee" && (
            <Column
              field="department"
              header="Department"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {eType.title === "Employee" && (
            <Column
              field="team"
              header="Team"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {eType.title === "Employee" && (
            <Column
              field="roles"
              header="Roles"
              style={{ minWidth: "16rem" }}
            ></Column>
          )}

          {/* VENDOR PART */}
          {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
            <Column
              field="username"
              header="Name"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
            <Column
              field="email"
              header="Email"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
            <Column
              field="mobile"
              header="Mobile"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
            <Column
              field="vendorName"
              header="Vendor"
              sortable
              style={{ minWidth: "16rem" }}
            ></Column>
          )}
          {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
            <Column
              field="vendorID"
              header="VendorID"
              sortable
              style={{ minWidth: "16rem" }}
              hidden
            ></Column>
          )}

          <Column
            header="Is Locked"
            style={{ minWidth: "16rem" }}
            body={isLockedBodyTemplate}
          ></Column>
          <Column
            body={actionBodyTemplate}
            exportable={false}
            style={{ minWidth: "12rem" }}
          ></Column>
        </DataTable>
        <Toast ref={toast} />
        <ConfirmDialog />
      </div>
      {selectedRow && (
        <Dialog
          visible={viewModal}
          modal
          header={headerElement("Edit", "User")}
          maximizable
          style={{ width: "60vw" }}
          onHide={() => {
            if (!EditUser) return;
            setViewModal(false);
            setSelectedRow(null);
          }}
        >
          <EditUser
            selectedRow={selectedRow}
            setReRenderKey={setReRenderKey}
            eType={eType}
          />
        </Dialog>
      )}
    </>
  );
};
export default UserTable;
