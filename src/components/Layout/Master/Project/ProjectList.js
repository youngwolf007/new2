import { useEffect, useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
const VendorList = ({ projects, onEdit, onDelete }) => {


    const updatedData = projects?.map(item => ({
        ...item,
        projectDuration: new Date(item.startDate).toLocaleDateString('en-US', { day: "2-digit", month: "numeric", year: "numeric" }) + '~' + new Date(item.endDate).toLocaleDateString('en-US', { day: "2-digit", month: "numeric", year: "numeric" }),
        bizFullName: `${item.name}(${item.knoxid})`,

    }))

    const [globalFilter, setGlobalFilter] = useState(null);

    const toast = useRef(null);
    const dtref = useRef(null)
    const edithandler = (id) => {

        onEdit(id);
    }

    const BizEmpNameTemplate = (rowData) => {

        return `${rowData.name}(${rowData.knoxid})`
    }
    const DescTemplate = (rowData) => {
        const stringWithHTML = rowData.description;
        const plainText = stringWithHTML.replace(/<[^>]*>/g, '');
        const shortText = plainText.slice(0, 10) + (plainText.length > 10 ? '...' : '')
        return <div title={rowData.description}>
            {shortText}
        </div>
    }
    const ProjectDurationTemplate = (rowData) => {
        const sDate = new Date(rowData.startDate).toLocaleDateString('en-US', { day: "2-digit", month: "numeric", year: "numeric" });
        const eDate = new Date(rowData.endDate).toLocaleDateString('en-US', { day: "2-digit", month: "numeric", year: "numeric" });
        return `${sDate} ~${eDate}`
    }
    const actionBodyTemplate = (rowData) => {

        return (
            <>
                <Button
                    icon="pi pi-pencil"
                    rounded
                    outlined
                    className="me-2 actionBtn"
                    onClick={() => edithandler(rowData.projectID
                    )}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    outlined
                    severity="danger"
                    className="actionBtn"
                    onClick={() => onDelete(rowData.projectID
                    )}
                />
            </>
        );
    };

    const header = (
        <div className="row align-items-center justify-content-end">
            <div className="col-6" style={{ fontSize: 'larger', fontWeight: '800' }}>User type List</div>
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
                value={updatedData}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} usertypes"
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
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    field="projectName"
                    header="ProjectName"
                    sortable
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    body={DescTemplate}
                    field="description"
                    header="Description"
                    sortable
                    exportable={true}
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    body={BizEmpNameTemplate}
                    field="bizFullName"
                    header="Biz Emp. Name"
                    sortable
                    exportable={true}
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    field="irpCode"
                    header="IRPCode"
                    sortable
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    body={ProjectDurationTemplate}
                    field="projectDuration"
                    header="Project Duration"
                    exportable={true}
                    sortable
                    style={{ minWidth: "10rem" }}
                ></Column>
                <Column
                    field="isDMZ"
                    header="IsDMZ"
                    sortable
                    style={{ minWidth: "5rem" }}
                ></Column>
                {/* <Column
                    field="isActive"
                    header="IsActive"
                    exportable={false}
                    style={{ minWidth: "16rem" }}
                ></Column> */}

                <Column
                    header="Action"
                    body={actionBodyTemplate}
                    exportable={false}
                    style={{ minWidth: "5rem" }}
                ></Column>
            </DataTable>
            <Toast ref={toast} />
            <ConfirmDialog />
        </>
    );
}
export default VendorList;