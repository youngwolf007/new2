import React, { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import "../styles/uploadReports.css";
import { UploadCandidateReports } from "../../../../services/bgvVendor/bgvService";
import { RadioButton } from "primereact/radiobutton";
import { InputTextarea } from "primereact/inputtextarea";
import { Message } from 'primereact/message';
const formData = new FormData();
const UploadReports = ({ visible, onHide, employeeData, uploadType, toast, handleRefresh, selectedCandidate }) => {

  // === CONFIGURATION ===
  const MAX_FILE_SIZE_MB = 10; // Maximum file size in MB
  // const ALLOWED_FILE_TYPES = ['doc', 'png', 'jpg', 'pdf', 'docx', 'jpeg', 'gif', 'ppt', 'pptx', 'csv', 'xlsx', 'xls']; // Allowed file extensions
  const ALLOWED_FILE_TYPES = ['pdf']; // Allowed file extensions
  // =====================

  const fileInputRef = useRef(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [file, setFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [isSuccess, setIsSuccess] = useState(true);
  const [remarks, setRemarks] = useState("");
  const [errors, setErrors] = useState({});
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFile(e.target.files[0]);
    if (!file) return;

    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.file;
      return newErrors;
    });

    // Reset error message
    setErrorMessage('');

    // Validate file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > MAX_FILE_SIZE_MB) {
      setErrorMessage(`File size exceeds the maximum limit of ${MAX_FILE_SIZE_MB}MB. Please upload a file smaller than ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    // Validate file type
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_FILE_TYPES.includes(fileExtension)) {
      setErrorMessage(`Invalid file type. Allowed file types: ${ALLOWED_FILE_TYPES.join(', ')}`);
      return;
    }

    setUploadingFile(file);
    setProgress(0);
    let percent = 0;
    const interval = setInterval(() => {
      percent += 10;
      setProgress(percent);
      if (percent >= 100) {
        clearInterval(interval);
        // Override previous file with new one (single file upload)
        setUploadedFile(file);
        // Hide progress section
        setUploadingFile(null);
        setProgress(0);
      }
    }, 200);
  };
  const removeFile = () => {
    setUploadedFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      setErrors({ file: 'Please Select File' });
      return;
    }
    if (!remarks) {
      setErrors({ remarks: 'Remarks is required.' });
      return;
    }
    if (remarks.trim().length > 500) {
      setErrors({ remarks: 'Remarks should be less than 500 characters' });
      return
    }
    onHide();
    formData.append("file", file)
    try {
      var candidateIds = ""
      if (uploadType == true) {
        candidateIds = selectedCandidate;
      }
      else {
        candidateIds = employeeData.candidateID;
      }
      const res = await UploadCandidateReports(candidateIds, decision, formData, remarks)
      if (res.result == "saved") {
        setIsSuccess(true);
        handleRefresh()
        setTimeout(() => {
          setShowSuccessDialog(true);
        }, 100);

      }
      else {
        setIsSuccess(false);
        setShowSuccessDialog(false)
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: "Please upload Correct File.",
          life: 3000,
        });
      }

    } catch (error) {
      console.error(error);
    }
  };

  const handleSuccessDialogClose = () => {
    setShowSuccessDialog(false);
  };
  const [decision, setDecision] = useState("Pass");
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
            <label className="section-title">Report Status</label>
            <div className="d-flex  flex-wrap gap-4 mb-4">
              <div className="d-flex  align-items-center">
                <RadioButton inputId="Pass" value="Pass" name="decision"
                  checked={decision === "Pass"}
                  onChange={() => setDecision("Pass")} />
                <label htmlFor="Pass" className="ms-2">Pass</label>
              </div>
              <div className="d-flex align-items-center">
                <RadioButton inputId="Fail" value="Fail" name="decision"
                  checked={decision === "Fail"}
                  onChange={() => setDecision("Fail")} />
                <label htmlFor="Fail" className="ms-2">Fail</label>
              </div>
            </div>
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
            <div>
              {errors.file && <Message severity="error" text={errors.file} />}
            </div>
            {/* Info */}
            <p className="file-info text-end mb-0">
              Upload files, each having maximum size of {MAX_FILE_SIZE_MB}MB.
              <br />
              Allowed file types: {ALLOWED_FILE_TYPES.join(', ')}
            </p>
            {/* Error Message */}
            {errorMessage && (
              <div className="error-message-wrapper mb-3">
                <i className="pi pi-exclamation-circle error-icon"></i>
                <span className="error-text">{errorMessage}</span>
              </div>
            )}
            {/* 🔴 SECTION 1: Uploaded File (ONLY after complete) */}
            {
              uploadedFile && (
                <div className="uploaded-card">
                  <div className="file-row">
                    <i className="pi pi-file file-icon"></i>
                    <span className="file-name">
                      {uploadedFile.name} ({Math.round(uploadedFile.size / 1024)} KB)
                    </span>
                    <i
                      className="pi pi-trash delete-icon"
                      onClick={removeFile}
                    ></i>
                  </div>
                </div>
              )
            }
            {/* 🔴 Upload Progress (DASHED CARD) */}
            {
              uploadingFile && (
                <div className="progress-card">
                  <div className="progress-bar-wrapper">
                    <div
                      className="progress-fill"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    File : {uploadingFile.name} ({Math.round(uploadingFile.size / 1024)} KB)
                  </div>

                </div>
              )
            }
            <div className="form-group mt-3">
              {/* <label htmlFor="remarks" className="form-label">
                Remarks
              </label> */}
              <textarea
                id="remarks"
                value={remarks}
                onChange={(e) => {
                  const value = e.target.value;
                  setRemarks(value);

                  // Clear error when user starts typing
                  if (value.trim()) {
                    setErrors((prev) => ({
                      ...prev,
                      remarks: ''
                    }));
                  }
                }}
                rows={4}
                placeholder="Enter remarks..."
                className="form-control"
              />
              {errors.remarks && <Message severity="error" text={errors.remarks} />}
            </div>

          </div>

          {/* FOOTER */}
          <div className="upload-footer">
            <button className="btn cancel-btn" onClick={onHide}>
              Cancel
            </button>
            <button className="btn btn-dark" onClick={(e) => handleSubmit(e)}>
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
