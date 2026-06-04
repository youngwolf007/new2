import { useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";
import { InputText } from "primereact/inputtext";
const LocationList = ({ locations, onEdit, onDelete }) => {
    const [globalFilter, setGlobalFilter] = useState(null);

    const toast = useRef(null);
    const dtref = useRef(null);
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
                    onClick={() => edithandler(rowData.locationID
                    )}
                />
                <Button
                    icon="pi pi-trash"
                    rounded
                    outlined
                    severity="danger"
                    className="actionBtn"
                    onClick={() => onDelete(rowData.locationID
                    )}
                />
            </>
        );
    };

    const header = (
        <div className="row align-items-center justify-content-end">
            <div className="col-6" style={{ fontSize: 'larger', fontWeight: '800' }}>Location List</div>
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
                value={locations}
                header={header}
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} locations"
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
                    style={{ minWidth: "10rem" }}
                ></Column>
                <Column
                    field="location"
                    header="Location"
                    sortable
                    style={{ minWidth: "16rem" }}
                ></Column>
                <Column
                    field="country"
                    header="Country"
                    sortable
                    style={{ minWidth: "7rem" }}
                ></Column>
                <Column
                    field="state"
                    header="State"
                    sortable
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    field="city"
                    header="City"
                    sortable
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    field="area"
                    header="Area"
                    sortable
                    style={{ minWidth: "8rem" }}
                ></Column>
                <Column
                    field="pinCode"
                    header="PinCode"
                    sortable
                    style={{ minWidth: "6rem" }}
                ></Column>
                {/* <Column
                    field="isActive"
                    header="IsActive"
                    sortable
                    style={{ minWidth: "5rem" }}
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
export default LocationList;