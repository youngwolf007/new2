import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import { RadioButton } from "primereact/radiobutton";

const BVGUploadModal = ({ onSubmit }) => {
    const [status, setStatus] = useState("Pass");
    const [remark, setRemark] = useState("");
    const [fileName, setFileName] = useState("");

    const fileInputRef = useRef(null);

    // 👉 Open file picker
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

    const handleSubmit = () => {
        onSubmit({
            org: "Q3 Technologies",
            user: "Vipin Sharma",
            date: "28/01/2026",
            remark,
            status,
            fileName
        });
    };

    return (
        <div className="bvg-modal-content">
            <div className="d-flex  flex-wrap gap-4 mb-3">
                <div className="d-flex  align-items-center">
                    <RadioButton inputId="approve" value="Cheese" name="decision"
                        checked={status === "Pass"}
                        onChange={() => setStatus("Pass")} />
                    <label htmlFor="approve" className="ms-2">Approve</label>
                </div>
                <div className="d-flex align-items-center">
                    <RadioButton inputId="reject" value="Mushroom" name="decision"
                        checked={status === "Fail"}
                        onChange={() => setStatus("Fail")} />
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
                <button className="btn btn-outline-dark btn-sm" >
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