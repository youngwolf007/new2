import React, { useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { CandidateTable } from "./CandidateTable";
import { UploadDialog } from "./UploadDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import './css/addprofile.css';

const INITIAL_DATA = [
    { id: 1, name: "Shiv Kumar", email: "shiv@gmail.com", contact: "9876543210", location: "Mumbai, MH", totalExp: "5 Years", relevantExp: "3 Years", noticePeriod: "30 Days", rateCard: "₹8,000/day", resume: "resume_shiv.pdf", status: "valid", duplicate: false },
    { id: 2, name: "Rahul Singh", email: "rahul@gmail.com", contact: "9123456789", location: "Delhi, DL", totalExp: "7 Years", relevantExp: "5 Years", noticePeriod: "60 Days", rateCard: "₹10,000/day", resume: "resume_rahul.pdf", status: "valid", duplicate: false },
    { id: 3, name: "Priya Sharma", email: "priya@gmail.com", contact: "9988776655", location: "Bangalore, KA", totalExp: "3 Years", relevantExp: "2 Years", noticePeriod: "15 Days", rateCard: "₹6,000/day", resume: "resume_priya.pdf", status: "missing", duplicate: true },
    { id: 4, name: "Amit Patel", email: "amit.patel@gmail.com", contact: "8765432109", location: "Ahmedabad, GJ", totalExp: "4 Years", relevantExp: "3 Years", noticePeriod: "45 Days", rateCard: "₹7,500/day", resume: "resume_amit.pdf", status: "valid", duplicate: false },
    { id: 5, name: "Sneha Reddy", email: "sneha.reddy@yahoo.com", contact: "7654321098", location: "Hyderabad, TG", totalExp: "6 Years", relevantExp: "4 Years", noticePeriod: "90 Days", rateCard: "₹9,000/day", resume: "resume_sneha.pdf", status: "valid", duplicate: false },
    { id: 6, name: "Vikram Mehta", email: "vikram.me@gmail.com", contact: "9988112233", location: "Pune, MH", totalExp: "8 Years", relevantExp: "6 Years", noticePeriod: "30 Days", rateCard: "₹12,000/day", resume: "resume_vikram.pdf", status: "valid", duplicate: false },
    { id: 7, name: "Anjali Verma", email: "anjali.verma@gmail.com", contact: "8877665544", location: "Chennai, TN", totalExp: "2 Years", relevantExp: "1 Year", noticePeriod: "15 Days", rateCard: "₹5,000/day", resume: "resume_anjali.pdf", status: "missing", duplicate: false },
    { id: 8, name: "Rajesh Gupta", email: "rajesh.gupta@hotmail.com", contact: "7766554433", location: "Kolkata, WB", totalExp: "10 Years", relevantExp: "7 Years", noticePeriod: "60 Days", rateCard: "₹15,000/day", resume: "resume_rajesh.pdf", status: "valid", duplicate: true },
];

const VALID_FILE_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const AddProfile = () => {
    const [mainModal, setMainModal] = useState(false);
    const [uploadModal, setUploadModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [files, setFiles] = useState([]);
    const [deleteRow, setDeleteRow] = useState(null);
    const [editingRowId, setEditingRowId] = useState(null);
    const [editFormData, setEditFormData] = useState(null);
    const [data, setData] = useState(INITIAL_DATA);

    // --- File Handling ---
    const handleFileSelect = (e) => {
        const selected = Array.from(e.target.files);
        const validated = selected.map((file) => ({
            file,
            name: file.name,
            size: (file.size / 1024).toFixed(1) + " KB",
            status: !VALID_FILE_TYPES.includes(file.type) ? "Invalid Type"
                : file.size > 10 * 1024 * 1024 ? "Too Large"
                : "Ready",
        }));
        setFiles((prev) => [...prev, ...validated]);
    };

    const removeFile = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

    // --- Delete ---
    const handleDeleteClick = (row) => { setDeleteRow(row); setDeleteModal(true); };

    const confirmDelete = () => {
        if (deleteRow) setData((prev) => prev.filter((item) => item.id !== deleteRow.id));
        setDeleteModal(false);
        setDeleteRow(null);
    };

    // --- Edit ---
    const handleEditClick = (row) => { setEditingRowId(row.id); setEditFormData({ ...row }); };

    const handleSaveEdit = () => {
        if (editFormData) setData((prev) => prev.map((item) => item.id === editFormData.id ? editFormData : item));
        setEditingRowId(null);
        setEditFormData(null);
    };

    const handleCancelEdit = () => { setEditingRowId(null); setEditFormData(null); };

    const handleEditChange = (field, value) => setEditFormData((prev) => ({ ...prev, [field]: value }));

    // --- Render ---
    return (
        <>
            <div className="m-5 p-5">
                <Button label="Add Profile" icon="pi pi-plus" className="p-button-primary"
                    onClick={() => setMainModal(true)} />
            </div>

            {/* Main Modal */}
            <Dialog
                maximizable
                header={
                    <div className="d-flex justify-content-between align-items-center w-100">
                        <h6 className="m-0">Candidate Review</h6>
                        <button className="me-4 btn btn-dark" onClick={() => setUploadModal(true)}>
                            Upload Profiles
                        </button>
                    </div>
                }
                visible={mainModal}
                style={{ width: "90dvw" }}
                onHide={() => setMainModal(false)}
            >
                <CandidateTable
                    data={data}
                    editingRowId={editingRowId}
                    editFormData={editFormData}
                    handleEditChange={handleEditChange}
                    handleEditClick={handleEditClick}
                    handleSaveEdit={handleSaveEdit}
                    handleCancelEdit={handleCancelEdit}
                    handleDeleteClick={handleDeleteClick}
                />
            </Dialog>

            {/* Upload Modal */}
            <UploadDialog
                visible={uploadModal}
                onHide={() => setUploadModal(false)}
                files={files}
                handleFileSelect={handleFileSelect}
                removeFile={removeFile}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmDialog
                visible={deleteModal}
                onHide={() => setDeleteModal(false)}
                deleteRow={deleteRow}
                onConfirm={confirmDelete}
            />
        </>
    );
};

export default AddProfile;
