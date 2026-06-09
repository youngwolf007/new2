import React from "react";

const FIELD_TYPES = {
    email: "email",
    contact: "tel",
    totalExp: "number",
    relevantExp: "number",
    noticePeriod: "number",
};

export const EditableCell = ({ field, row, editingRowId, editFormData, handleEditChange }) => {
    const isEditing = editingRowId === row.id;
    const editData = editFormData || row;

    return isEditing ? (
        <input
            className="edit-cell-input"
            type={FIELD_TYPES[field] || "text"}
            value={editData[field] ?? ""}
            onChange={(e) => handleEditChange(field, e.target.value)}
            min={FIELD_TYPES[field] === "number" ? 0 : undefined}
        />
    ) : (
        <span className="cell-value">{row[field] ?? <span className="cell-empty">—</span>}</span>
    );
};
