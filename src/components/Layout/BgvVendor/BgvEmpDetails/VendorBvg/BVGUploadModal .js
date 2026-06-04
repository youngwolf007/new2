import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import { RadioButton } from "primereact/radiobutton";
import { UploadCandidateReports } from "../../../../../services/bgvVendor/bgvService";
const formData = new FormData();
const BVGUploadModal = ({ onSubmit, toast, selectedCandidate }) => {
    const [status, setStatus] = useState("Pass");
    const [remark, setRemark] = useState("");
    const [fileName, setFileName] = useState("");
    const fileInputRef = useRef(null);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [isSuccess, setIsSuccess] = useState(true);
    const [decision, setDecision] = useState("Pass");
    const handleFileClick = () => {
        fileInputRef.current.click();
    };

    // 👉 Handle file select
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFileName(file.name);
        }
    };

    const handleSuccessDialogClose = () => {
        setShowSuccessDialog(false);
    };
    const handleSubmit = async () => {
        if (!fileName) {
            alert("Please Select File");
            return;
        }
        setShowSuccessDialog(false);
        formData.append("file", fileName)
        try {
            const res = await UploadCandidateReports(selectedCandidate, decision, formData, remark)
            if (res.result == "saved") {
                setIsSuccess(true);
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

    return (
        <div className="bvg-modal-content">
            <div className="d-flex  flex-wrap gap-4 mb-3">
                <div className="d-flex  align-items-center">
                    <RadioButton inputId="Pass" value="Pass" name="decision"
                        checked={decision === "Pass"}
                        onChange={() => setDecision("Pass")} />
                    <label htmlFor="approve" className="ms-2">Pass</label>
                </div>
                <div className="d-flex align-items-center">
                    <RadioButton inputId="Fail" value="Fail" name="decision"
                        checked={decision === "Fail"}
                        onChange={() => setDecision("Fail")} />
                    <label htmlFor="reject" className="ms-2">Reject</label>
                </div>
            </div>
            {/* PASS FAIL */}

            {/* FILE UPLOAD - FIXED */}
            <div className="bvg-file-row">

                {/* Hidden input */}
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                />

                {/* Button */}
                <button
                    type="button"
                    className="bvg-choose-btn"
                    onClick={handleFileClick}
                >
                    Choose File
                </button>

                {/* File Name */}
                <span className="bvg-file-text">
                    {fileName}
                </span>

                {/* Icon */}
                <i
                    className="pi pi-cloud-upload bvg-upload-icon"
                    onClick={handleFileClick}
                ></i>
            </div>

            {/* REMARK */}
            <div className="bvg-remark-box">
                <textarea
                    placeholder="Type..."
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                />
            </div>

            {/* FOOTER */}
            <div className="bvg-footer">
                <button className="btn btn-outline-dark btn-sm" onClick={handleSuccessDialogClose} >
                    Cancel
                </button>
                <button className="btn btn-dark btn-sm" onClick={handleSubmit} >
                    Submit
                </button>
            </div>
        </div>
    );
};

export default BVGUploadModal;