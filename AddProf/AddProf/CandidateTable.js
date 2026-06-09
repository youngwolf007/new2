import React from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { EditableCell } from "./EditableCell";
import { NameCell } from "./NameCell";
import { StatusCell } from "./StatusCell";
import { ResumeCell } from "./ResumeCell";
import { ActionCell } from "./ActionCell";

const EDITABLE_FIELDS = [
    { header: "Email", field: "email" },
    { header: "Contact", field: "contact" },
    { header: "Location", field: "location" },
    { header: "Total Exp.", field: "totalExp" },
    { header: "Relevant Exp.", field: "relevantExp" },
    { header: "Notice Period", field: "noticePeriod" },
    { header: "RateCard", field: "rateCard" },
];

export const CandidateTable = ({
    data, editingRowId, editFormData,
    handleEditChange, handleEditClick,
    handleSaveEdit, handleCancelEdit, handleDeleteClick
}) => {
    return (
        <DataTable
            value={data}
            paginator
            rows={5}
            scrollable
            scrollWidth="auto"
            className="datatable-scroll"
            rowClassName={(row) => row.id === editingRowId ? "editing-row" : ""}
        >
            <Column header="Full Name" body={(row) => (
                <NameCell row={row} editingRowId={editingRowId} editFormData={editFormData} handleEditChange={handleEditChange} />
            )} />

            {EDITABLE_FIELDS.map(({ header, field }) => (
                <Column key={field} header={header} body={(row) => (
                    <EditableCell field={field} row={row} editingRowId={editingRowId}
                        editFormData={editFormData} handleEditChange={handleEditChange} />
                )} />
            ))}

            <Column header="Status" body={(row) => <StatusCell row={row} />} />
            <Column header="Resume" body={(row) => <ResumeCell row={row} />} />
            <Column header="Actions" body={(row) => (
                <ActionCell row={row} editingRowId={editingRowId}
                    handleEditClick={handleEditClick} handleSaveEdit={handleSaveEdit}
                    handleCancelEdit={handleCancelEdit} handleDeleteClick={handleDeleteClick} />
            )} />
        </DataTable>
    );
};
