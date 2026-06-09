import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

const getStatusClass = (status) => {
    switch (status) {
        case "Ready": return "status-success";
        case "Invalid Type": return "status-danger";
        case "Too Large": return "status-warning";
        default: return "status-secondary";
    }
};

export const UploadDialog = ({ visible, onHide, files, handleFileSelect, removeFile }) => {
    return (
        <Dialog
            header="Upload Profiles"
            visible={visible}
            style={{ width: "520px" }}
            onHide={onHide}
        >
            <div className="upload-box">
                <img src={process.env.PUBLIC_URL + '/assets/img/noFile.svg'} className="bvg-empty-icon" />
                <h6>Upload Resume Files</h6>
                <p className="text-muted small">
                    Only PDF, DOC, DOCX allowed • Max 10MB
                </p>
                <input
                    type="file"
                    multiple
                    className="upload-input"
                    onChange={handleFileSelect}
                />
            </div>

            <div className="mt-3">
                {files.map((f, i) => (
                    <div key={i} className="file-row">
                        <div>
                            <strong>{f.name}</strong>
                            <div className="small text-muted">{f.size}</div>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span className={`status-badge ${getStatusClass(f.status)}`}>
                                {f.status}
                            </span>
                            <i
                                className="pi pi-times remove-icon"
                                onClick={() => removeFile(i)}
                            ></i>
                        </div>
                    </div>
                ))}
            </div>

            <Button
                label="Upload Resume"
                className="w-100 mt-3"
                disabled={!files.some((f) => f.status === "Ready")}
            />
        </Dialog>
    );
};
