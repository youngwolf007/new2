import React from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { Dropdown } from "primereact/dropdown";

const getStatusClass = (status) => {
    switch (status) {
        case "Ready": return "status-success";
        case "Uploading": return "status-secondary";
        case "Parsed": return "status-success";
        case "Failed": return "status-danger";
        case "Invalid Type": return "status-danger";
        case "Too Large": return "status-warning";
        default: return "status-secondary";
    }
};

export const UploadDialog = ({
    visible, onHide, files, handleFileSelect,
    removeFile, onUpload, onParse, uploading,
    role, vendorList, selectedVendor, onVendorChange
}) => {
    const hasReadyFiles = files.some((f) => f.status === "Ready");
    const hasUploadedFiles = files.some((f) => f.status === "Uploaded");
    const isPmg = role === "PMG";
    const vendorOk = !isPmg || selectedVendor;

    const isDisabled = uploading
        ? true
        : (!hasReadyFiles && !hasUploadedFiles) || (!vendorOk && hasReadyFiles);

    const buttonLabel = uploading
        ? "Uploading..."
        : hasReadyFiles
            ? "Upload"
            : "Parse Resumes";

    const handleButtonClick = () => {
        if (hasReadyFiles) onUpload();
        else if (hasUploadedFiles) onParse();
    };

    return (
        <Dialog
            header="Upload Resumes"
            visible={visible}
            style={{ width: "520px" }}
            onHide={onHide}
        >
            <div className="upload-box">
                <img src={process.env.PUBLIC_URL + '/assets/img/noFile.svg'} className="bvg-empty-icon" alt="no file" />
                <h6>Upload Resume Files</h6>
                <p className="text-muted small">
                    Only PDF, DOC, DOCX allowed &bull; Max 10MB per file
                </p>
                <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx"
                    className="upload-input"
                    onChange={handleFileSelect}
                />
            </div>
            {isPmg && (
                <div className="mt-3">
                    <label className="form-label fw-bold">Vendor <span className="text-danger">*</span></label>
                    <Dropdown
                        value={selectedVendor}
                        options={vendorList || []}
                        optionLabel="title"
                        onChange={(e) => onVendorChange(e.value)}
                        placeholder="Select Vendor"
                        className="w-100"
                        filter
                    />
                </div>
            )}

            <div className="mt-3">
                {files.map((f, i) => (
                    <div key={i} className="file-row">
                        <div className="flex-1">
                            <strong>{f.name}</strong>
                            <div className="small text-muted">{f.size}</div>
                            {f.status === "Uploading" && (
                                <ProgressBar mode="indeterminate" style={{ height: '3px', marginTop: '4px' }} />
                            )}
                            {f.message && (
                                <div className="small text-danger mt-1">{f.message}</div>
                            )}
                        </div>
                        <div className="d-flex align-items-center gap-2">
                            <span className={`status-badge ${getStatusClass(f.status)}`}>
                                {f.status}
                            </span>
                            {(f.status === "Ready" || f.status === "Failed") && (
                                <i
                                    className="pi pi-times remove-icon"
                                    onClick={() => removeFile(i)}
                                ></i>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <Button
                label={buttonLabel}
                icon={uploading ? "pi pi-spin pi-spinner" : hasReadyFiles ? "pi pi-upload" : "pi pi-file"}
                className="w-100 mt-3"
                disabled={isDisabled}
                onClick={handleButtonClick}
            />
        </Dialog>
    );
};
