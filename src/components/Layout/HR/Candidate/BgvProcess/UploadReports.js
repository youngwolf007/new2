import React, { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import "../styles/uploadReports.css";
const UploadReports = ({ visible, onHide }) => {
  const fileInputRef = useRef(null);
  const [uploadingFile, setUploadingFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [isSuccess, setIsSuccess] = useState(true);
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingFile(file);
    setProgress(0);
    let percent = 0;
    const interval = setInterval(() => {
      percent += 10;
      setProgress(percent);
      if (percent >= 100) {
        clearInterval(interval);
        // Move to uploaded list
        setUploadedFiles((prev) => [...prev, file]);
        // Hide progress section
        setUploadingFile(null);
        setProgress(0);
      }
    }, 200);
  };
  const removeFile = (index) => {
    const updated = [...uploadedFiles];
    updated.splice(index, 1);
    setUploadedFiles(updated);
  };

  const handleSubmit = () => {
    // Hide upload dialog first
    onHide();
    // Simulate success/failure - change to false for failed case
    setIsSuccess(true);
    // Show success dialog after upload dialog is hidden
    setTimeout(() => {
      setShowSuccessDialog(true);
    }, 100);
  };

  const handleSuccessDialogClose = () => {
    setShowSuccessDialog(false);
  };
  return (
    <>
      <Dialog
        visible={visible}
        onHide={onHide}
        header="Upload Reports"
        modal
        className="upload-dialog"
        style={{ width: "30dvw" }}
      >
        {/* BODY */}
        <>
          <div className="upload-body">
            <label className="section-title">Upload Reports</label>
            {/* Upload Box */}
            <div className="upload-box d-flex align-items-center">
              <button
                className="btn choose-btn"
                onClick={() => fileInputRef.current.click()}
              >
                Choose File
              </button>
              <span className="upload-text ms-3">Upload file</span>
              <input
                type="file"
                ref={fileInputRef}
                hidden
                onChange={handleFileChange}
              />
              <i className="pi pi-cloud-upload upload-icon ms-auto pe-2"></i>
            </div>
            {/* Info */}
            <p className="file-info text-end mb-0">
              Upload files, each having maximum size of 10MB.
              <br />
              Allowed file types: doc, png, jpg, pdf, docx, jpeg, gif, ppt,
              pptx, csv, xlsx, xls
            </p>
            {/* 🔴 SECTION 1: Uploaded Files (ONLY after complete) */}
            {uploadedFiles.length > 0 && (
              <>
                {uploadedFiles.map((file, index) => (
                  <div className="uploaded-card">
                    <div className="file-row" key={index}>
                      <i className="pi pi-file file-icon"></i>
                      <span className="file-name">
                        {file.name} ({Math.round(file.size / 1024)} KB)
                      </span>
                      <i
                        className="pi pi-trash delete-icon"
                        onClick={() => removeFile(index)}
                      ></i>
                    </div>
                  </div>
                ))}
              </>
            )}
            {/* 🔴 Upload Progress (DASHED CARD) */}
            {uploadingFile && (
              <div className="progress-card">
                <div className="progress-bar-wrapper">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  File : {uploadingFile.name} (
                  {Math.round(uploadingFile.size / 1024)} KB)
                </div>
              </div>
            )}
            {/* 🔴 SECTION 3: Empty = nothing (no UI) */}
          </div>
          {/* FOOTER */}
          <div className="upload-footer">
            <button className="btn cancel-btn" onClick={onHide}>
              Cancel
            </button>
            <button className="btn btn-dark" onClick={handleSubmit}>
              Submit
            </button>
          </div>
        </>
      </Dialog>

      {/* Success/Failure Dialog */}
      <Dialog
        visible={showSuccessDialog}
        onHide={handleSuccessDialogClose}
        className="success-dialog"
        style={{ width: "400px" }}
        modal
        closable={false}
        showHeader={false}
      >
        <div className="success-content">
          <div className="success-icon-wrapper">
            <i
              className={`pi ${isSuccess ? "pi-check-circle" : "pi-times-circle"
                } success-icon`}
            ></i>
          </div>
          <h3 className="success-title">
            {isSuccess ? "Successfully" : "Failed"}
          </h3>
          <p className="success-message">
            {isSuccess
              ? "You have successfully uploaded"
              : "Upload failed. Please try again."}
          </p>
          <button className="btn btn-dark" onClick={handleSuccessDialogClose}>
            Okay
          </button>
        </div>
      </Dialog>
    </>
  );
};
export default UploadReports;
