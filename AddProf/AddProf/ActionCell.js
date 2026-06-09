import React from "react";

export const ActionCell = ({ row, editingRowId, handleEditClick, handleSaveEdit, handleCancelEdit, handleDeleteClick }) => {
    const isEditing = editingRowId === row.id;

    return (
        <div className="action-cell">
            {isEditing ? (
                <>
                    <button
                        className="action-btn action-btn--save"
                        title="Save changes"
                        onClick={handleSaveEdit}
                    >
                        <i className="bi bi-check-lg"></i>
                    </button>
                    <button
                        className="action-btn action-btn--cancel"
                        title="Cancel"
                        onClick={handleCancelEdit}
                    >
                        <i className="bi bi-x-lg"></i>
                    </button>
                </>
            ) : (
                <button
                    className="action-btn action-btn--edit"
                    title="Edit row"
                    onClick={() => handleEditClick(row)}
                >
                    <i className="bi bi-pencil"></i>
                </button>
            )}
            <button
                className="action-btn action-btn--delete"
                title="Delete"
                onClick={() => handleDeleteClick(row)}
            >
                <i className="bi bi-trash"></i>
            </button>
        </div>
    );
};
