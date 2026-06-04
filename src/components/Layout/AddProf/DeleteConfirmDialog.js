import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

export const DeleteConfirmDialog = ({ visible, onHide, deleteRow, onConfirm }) => {
    return (
        <Dialog
            header="Confirm Delete"
            visible={visible}
            style={{ width: "400px" }}
            onHide={onHide}
        >
            <div className="p-0">
                <p className="mb-3">
                    <i className="pi pi-exclamation-triangle text-warning me-2"></i>
                    Are you sure you want to delete <strong>{deleteRow?.name}</strong>?
                </p>
                <div className="d-flex justify-content-end gap-2">
                    <Button label="Cancel" severity="secondary" onClick={onHide} />
                    <Button label="Delete" severity="danger" onClick={onConfirm} />
                </div>
            </div>
        </Dialog>
    );
};
