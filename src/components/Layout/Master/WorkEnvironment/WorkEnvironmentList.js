import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { ConfirmDialog } from "primereact/confirmdialog";
import { DataTable } from "primereact/datatable";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useRef, useState } from "react";

const WorkEnvironmentList = ({ workEnvironments, onEdit, onDelete }) => {
    const [globalFilter, setGlobalFilter] = useState(null);

    const toast = useRef(null);
    const dtref = useRef(null)
    const edithandler = (id) => {

        onEdit(id);
    }


    const actionBodyTemplate = (rowData) => {

        return (
            <>
                <Button
                    icon="pi pi-pencil"
                    rounded
                    outlined
                    className="me-2 actionBtn"
                    onClick={() => edithandler(rowData.workEnvironmentID
                    )}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    outlined
                    severity="danger"
                    className="actionBtn"
                    onClick={() => onDelete(rowData.workEnvironmentID
                    )}
                />
            </>
        );
    };

    const header = (
        <div className="row align-items-center justify-content-end">
            <div className="col-6" style={{ fontSize: 'larger', fontWeight: '800' }}>WorkEnvironment List</div>
            <div className="col-6 text-end d-flex justify-content-end">

                <IconField iconPosition="left" className="d-flex me-2">
                    <InputIcon className="pi pi-search" />
                    <InputText
                        type="search"
                        onInput={(e) => setGlobalFilter(e.target.value)}
                        placeholder="Search..."
                    />
                </IconField>
                <Button icon="pi pi-download" outlined className="actionBtn" onClick={() => dtref.current.exportCSV()} tooltip="Download" tooltipOptions={{ position: "top" }}>

                </Button>
            </div>
        </div>
    );


    return (
        <>
            <DataTable
                ref={dtref}
                header={header}
                value={workEnvironments}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} workenv."
                globalFilter={globalFilter}
                className="p-datatable "
                normal
                scrollable
                emptyMessage="No record found"
            >
                <Column
                    field="companyName"
                    header="Company Name"
                    sortable
                    style={{ minWidth: "16rem" }}
                ></Column>
                <Column
                    field="workEnvironment"
                    header="Work Environment"
                    sortable
                    style={{ minWidth: "16rem" }}
                ></Column>
                <Column
                    field="isActive"
                    header="IsActive"
                    exportable={false}
                    style={{ minWidth: "16rem" }}
                ></Column>

                <Column
                    body={actionBodyTemplate}
                    exportable={false}
                    style={{ minWidth: "12rem" }}
                ></Column>
            </DataTable>
            <Toast ref={toast} />
            <ConfirmDialog />
        </>
    );
}
export default WorkEnvironmentList;