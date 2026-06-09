import React from "react";

export const NameCell = ({ row, editingRowId, editFormData, handleEditChange }) => {
    const isEditing = editingRowId === row.id;
    const editData = editFormData || row;
    const initials = row.name ? row.name.split(" ").map((n) => n[0]).join("") : "NA";

    return (
        <div className="d-flex align-items-center gap-2" style={{ minWidth: '220px' }}>
            <div className="avatar" style={{ flexShrink: 0 }}>{initials}</div>
            <div style={{ minWidth: '80px', width: '100%' }}>
                {isEditing ? (
                    <input
                        className="form-control form-control-sm"
                        value={editData.name}
                        onChange={(e) => handleEditChange('name', e.target.value)}
                    />
                ) : (
                    <div className="fw-bold">{row.name || "Unknown"}</div>
                )}
            </div>
        </div>
    );
};
