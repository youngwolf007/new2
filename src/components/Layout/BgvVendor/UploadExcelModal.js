import React, { useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import Form from "react-bootstrap/Form";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { Link } from "react-router-dom";
import { Loader } from "lucide-react";
export default function UploadExcelModal({ visible, onHide, onFileUpload, isError, data }) {
    const [showLoader, setShowLoader] = useState(false);
    const [isSubmit, setIsSubmit] = useState(false)
    const [isValid, setIsValid] = useState('')
    const fileRef = useRef();
    const handleFileChange = () => { setIsSubmit(false) }
    const DownloadError = () => {
        try {
            const filterData = data.result.map(item => ({
                "Full Name": item.fullName,
                "Contact": item.contact,
                "Email": item.email,
                "Designation": item.designation,
                "JobTitle": item.jobTitle,
                "Department": item.department,
                "WorkLocation": item.workLocation,
                "EmployeeType": item.employeeType,
                "Error": item.error,
            })
                
             );
        // 1. Convert JSON array to worksheet
        const worksheet = XLSX.utils.json_to_sheet(filterData);

        // 2. Create workbook and append worksheet
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

        // 3. Write workbook to binary array
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

        // 4. Create Blob and trigger download
        const fileData = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(fileData, "ErrorLog.xlsx");
        }
        catch (error){ 
        }
    }
    const onContinue = async (e) => {
        setShowLoader(true);
        e.preventDefault();
        setIsSubmit(true);
        const allowedFileExt = ["xls", "xlsx"];
        const file = fileRef.current.files[0];
        if (file) {
            const fileExt = file.name.split('.').pop().toLowerCase();
            if (allowedFileExt.includes(fileExt)) {
                const { success } = await onFileUpload(file)
                if (success) {
                    isError = false;
                    setIsValid('Candidate uploaded successfully!')
                    setShowLoader(false);
                }
                else
                {
                    isError = true;
                    setShowLoader(false);
                }
            }
        }
        else
        {
         setShowLoader(false);
         isError = false;
         setIsValid('Please select valid file!')
        }
         setShowLoader(false);
        setIsSubmit(false)
    }
    const footer = (
        <div className="d-flex justify-content-end">
            <Button
                label="Upload"
                onClick={onContinue}
                disabled={isSubmit} // trigger sidebar open
            />
        </div>
    );

    return (
        <Dialog
            header="Upload Candidate Excel"
            visible={visible}
            onHide={ onHide}
            footer={footer}
            style={{ width: "528px" }}
            closable
            modal
            className="initiate-link-modal"
        >
            <div className="p-field-radiobutton">
                <Form.Control
                    type="file"
                    name="attachement"
                    onChange={handleFileChange}
                    ref={fileRef}
                    accept=".xls,.xlsx"
                />
            </div>
            {isValid && <div className="d-flex justify-content-between mt-2">
                <span className="text-danger">{isValid} </span>
            </div>}
            
            {isError && isValid=="" && <div className="d-flex justify-content-between mt-2">
                <span className="text-danger">{data.errorMessages} </span>
                {data.errorMessages!="" && data.errorMessages!="Kindly Decrypt the NASCA Excel." &&  <span><Link onClick={DownloadError}>Download Log</Link> </span> }
            </div>}
            <div style={{ marginLeft: '40%' }} > {showLoader && <Loader />}</div>

        </Dialog>
    );
}