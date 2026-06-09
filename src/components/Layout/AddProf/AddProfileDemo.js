import React, { useState, useEffect, useRef, useCallback } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { CandidateTable } from "./CandidateTable";
import { UploadDialog } from "./UploadDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import {
    GetDropdown,
    GetVendorsByJobId,
    UploadFile,
    ExtractResumeDetails,
    AddProfile as postProfile,
    resetMockState,
} from "./mockServices";
import { validateRow, mapToAPI, deriveStatus } from "./validators";
import './css/addprofile.css';

const VALID_FILE_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ROLE_OPTIONS = [
    { label: "HR", value: "HR" },
    { label: "PMG", value: "PMG" },
];

const DEMO_JOBCODE = "JOB-DEMO-001";

/**
 * Self-contained demo version of AddProfile.
 * Uses mock services — no real API calls are made.
 *
 * Props:
 *   isVisible     {boolean}
 *   setIsVisible  {Function}
 *   jobcode       {string}   optional, defaults to "JOB-DEMO-001"
 *   initialRole   {string}   optional, "HR" | "PMG", defaults to "HR"
 *                            The role switcher in the demo toolbar overrides this at runtime.
 */
const AddProfileDemo = ({
    isVisible,
    setIsVisible,
    jobcode = DEMO_JOBCODE,
    initialRole = "HR",
}) => {
    const toast = useRef(null);

    // Demo-only: runtime role switcher so you can show HR vs PMG flows
    const [role, setRole] = useState(initialRole);

    // --- State ---
    const [data, setData] = useState([]);
    const [uploadModal, setUploadModal] = useState(false);
    const [reuploadTargetId, setReuploadTargetId] = useState(null);
    const [deleteModal, setDeleteModal] = useState(false);
    const [files, setFiles] = useState([]);
    const [deleteRow, setDeleteRow] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [selectedVendor, setSelectedVendor] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState([]);

    // Dropdowns
    const [locationOptions, setLocationOptions] = useState([]);
    const [primarySkillsOptions, setPrimarySkillsOptions] = useState([]);
    const [vendorList, setVendorList] = useState([]);

    // --- Load dropdowns ---
    useEffect(() => {
        GetDropdown(["Location", "PrimarySkills"]).then((d) => {
            if (d) {
                setLocationOptions(d[0] || []);
                setPrimarySkillsOptions(d[1]?.map((item) => item.title) || []);
            }
        });
    }, []);

    useEffect(() => {
        if (jobcode && role === "PMG") {
            GetVendorsByJobId(jobcode).then((d) => setVendorList(d || [])).catch(() => {});
        } else {
            setVendorList([]);
        }
    }, [jobcode, role]);

    const nextId = useCallback(() => Date.now() + Math.floor(Math.random() * 1000), []);

    // --- File Handling ---
    const handleFileSelect = (e) => {
        const selected = Array.from(e.target.files);
        const validated = selected.map((file) => ({
            file,
            name: file.name,
            size: (file.size / 1024).toFixed(1) + " KB",
            status: !VALID_FILE_TYPES.includes(file.type) ? "Invalid Type"
                : file.size > MAX_FILE_SIZE ? "Too Large"
                : "Ready",
        }));
        setFiles((prev) => [...prev, ...validated]);
    };

    const removeFile = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

    // --- Upload ---
    const handleUpload = async () => {
        const readyFiles = files.filter((f) => f.status === "Ready");
        if (readyFiles.length === 0) return;

        setUploading(true);
        setFiles((prev) => prev.map((f) =>
            readyFiles.some((r) => r.name === f.name) ? { ...f, status: "Uploading" } : f
        ));

        const failedFiles = [];

        for (const fileEntry of readyFiles) {
            try {
                const uploadFormData = new FormData();
                uploadFormData.append("File", fileEntry.file);
                uploadFormData.append("MetadataJson", "");

                const uploadResult = await UploadFile(uploadFormData);
                if (!uploadResult?.isSuccess || !uploadResult?.result?.fileId) {
                    throw new Error(uploadResult?.errorMessages || "Upload failed");
                }

                setFiles((prev) => prev.map((f) =>
                    f.name === fileEntry.name
                        ? { ...f, status: "Uploaded", fileId: uploadResult.result.fileId, originalFileName: uploadResult.result.originalFileName }
                        : f
                ));
            } catch {
                failedFiles.push(fileEntry.name);
                setFiles((prev) => prev.map((f) =>
                    f.name === fileEntry.name ? { ...f, status: "Failed", message: "Upload failed" } : f
                ));
            }
        }

        setUploading(false);

        if (failedFiles.length > 0) {
            toast.current?.show({
                severity: "error",
                summary: `${failedFiles.length} file(s) failed to upload`,
                detail: failedFiles.join(", "),
                life: 4000,
            });
        }
    };

    // --- Parse ---
    const handleParse = async () => {
        const uploaded = files
            .filter((f) => f.status === "Uploaded")
            .map((f) => ({ fileId: f.fileId, originalFileName: f.originalFileName, name: f.name }));

        if (uploaded.length === 0) return;

        setUploadedFiles(uploaded);
        setUploadModal(false);
        setUploading(true);

        let loadingRows;
        if (reuploadTargetId) {
            loadingRows = uploaded.map((uf) => ({
                id: reuploadTargetId,
                isLoading: true,
                status: "parsing",
                name: "", email: "", contact: "", location: "",
                totalExpValue: "", totalExpUnit: { name: "Year", code: "Year" },
                relevantExpValue: "", relevantExpUnit: { name: "Year", code: "Year" },
                noticePeriodValue: "", noticePeriodUnit: { name: "Day", code: "Day" },
                rateCardValue: "",
                vendor: selectedVendor || "",
                skills: [],
                resumeFile: null,
                resume: uf.originalFileName || "",
                fileId: uf.fileId,
                duplicate: false,
                errors: {},
            }));
            setData(prev => prev.map(r => r.id === reuploadTargetId ? { ...r, isLoading: true, status: "parsing" } : r));
        } else {
            loadingRows = uploaded.map((uf) => ({
                id: nextId(),
                isLoading: true,
                status: "parsing",
                name: "", email: "", contact: "", location: "",
                totalExpValue: "", totalExpUnit: { name: "Year", code: "Year" },
                relevantExpValue: "", relevantExpUnit: { name: "Year", code: "Year" },
                noticePeriodValue: "", noticePeriodUnit: { name: "Day", code: "Day" },
                rateCardValue: "",
                vendor: selectedVendor || "",
                skills: [],
                resumeFile: null,
                resume: uf.originalFileName || "",
                fileId: uf.fileId,
                duplicate: false,
                errors: {},
            }));
            setData(prev => [...loadingRows, ...prev]);
        }

        const parsedRows = [];
        const failedIndices = [];

        for (let i = 0; i < uploaded.length; i++) {
            const uf = uploaded[i];
            try {
                const extracted = await ExtractResumeDetails({ fileId: uf.fileId, jobCode: jobcode });

                if (extracted) {
                    const mapped = {
                        name: extracted.name || "",
                        email: extracted.email || "",
                        contact: extracted.contactNumber || "",
                        location: "",
                        totalExpValue: extracted.totalExperience ?? "",
                        totalExpUnit: { name: "Year", code: "Year" },
                        relevantExpValue: extracted.relevantExperienceYears ?? "",
                        relevantExpUnit: { name: "Year", code: "Year" },
                        noticePeriodValue: "",
                        noticePeriodUnit: { name: "Day", code: "Day" },
                        rateCardValue: "",
                        vendor: selectedVendor || "",
                        skills: extracted.relevantSkills
                            ? extracted.relevantSkills.split(",").map(s => s.trim()).filter(Boolean)
                            : [],
                        resumeFile: null,
                        resume: uf.originalFileName || "",
                        fileId: uf.fileId,
                        duplicate: false,
                    };

                    const errors = validateRow(mapped, role);
                    const row = {
                        ...mapped,
                        id: loadingRows[i].id,
                        isLoading: false,
                        errors,
                        status: deriveStatus(errors, false),
                    };

                    setData((prev) => prev.map((r) => r.id === row.id ? row : r));
                    parsedRows.push(row);
                } else {
                    throw new Error("Extraction returned no data");
                }
            } catch {
                setData((prev) => prev.map((r) =>
                    r.id === loadingRows[i].id ? { ...r, isLoading: false, status: "error" } : r
                ));
                failedIndices.push(i);
            }
        }

        setUploading(false);
        setUploadedFiles([]);
        setSelectedVendor(null);

        const successCount = parsedRows.length;
        const failCount = failedIndices.length;

        if (successCount > 0) {
            const validCount = parsedRows.filter((r) => r.status === "valid").length;
            const errorCount = successCount - validCount;
            toast.current?.show({
                severity: errorCount > 0 ? "warn" : "success",
                summary: `Parsed ${successCount} resume${successCount > 1 ? "s" : ""}`,
                detail: `${validCount} valid, ${errorCount} need correction`,
                life: 4000,
            });
        }

        if (failCount > 0) {
            toast.current?.show({
                severity: "error",
                summary: `${failCount} resume(s) failed to parse`,
                life: 4000,
            });
        }
    };

    // --- Save ---
    const saveRow = useCallback(async (editedRow, originalRow) => {
        setData(prev => prev.map(r => {
            if (r.id === editedRow.id) {
                return { ...editedRow, errors: {}, status: deriveStatus({}, editedRow.duplicate || false) };
            }
            return r;
        }));

        try {
            const formData = mapToAPI(editedRow, jobcode);
            const res = await postProfile(formData);
            if (!res?.isSuccess) {
                setData(prev => prev.map(r => r.id === originalRow.id ? originalRow : r));
                toast.current?.show({
                    severity: "error",
                    summary: `Failed: ${editedRow.name || "Unknown"}`,
                    detail: res?.errorMessages || "Save failed",
                    life: 3000,
                });
                return;
            }
            toast.current?.show({
                severity: "success",
                summary: `Saved ${editedRow.name || "profile"}`,
                life: 2000,
            });
        } catch {
            setData(prev => prev.map(r => r.id === originalRow.id ? originalRow : r));
            toast.current?.show({
                severity: "error",
                summary: `Failed: ${editedRow.name || "Unknown"}`,
                detail: "Save failed",
                life: 3000,
            });
        }
    }, [jobcode]);

    // --- Delete ---
    const handleDeleteClick = (row) => { setDeleteRow(row); setDeleteModal(true); };
    const confirmDelete = () => {
        if (deleteRow) setData((prev) => prev.filter((item) => item.id !== deleteRow.id));
        setDeleteModal(false);
        setDeleteRow(null);
    };

    // --- Re-upload ---
    const handleReUpload = async (row) => {
        setData((prev) => prev.map((r) =>
            r.id === row.id ? { ...r, isLoading: true, status: "parsing" } : r
        ));
        try {
            const extracted = await ExtractResumeDetails({ fileId: row.fileId, jobCode: jobcode });
            if (extracted) {
                const mapped = {
                    name: extracted.name || "",
                    email: extracted.email || "",
                    contact: extracted.contactNumber || "",
                    location: "",
                    totalExpValue: extracted.totalExperience ?? "",
                    totalExpUnit: { name: "Year", code: "Year" },
                    relevantExpValue: extracted.relevantExperienceYears ?? "",
                    relevantExpUnit: { name: "Year", code: "Year" },
                    noticePeriodValue: "",
                    noticePeriodUnit: { name: "Day", code: "Day" },
                    rateCardValue: "",
                    vendor: selectedVendor || "",
                    skills: extracted.relevantSkills
                        ? extracted.relevantSkills.split(",").map(s => s.trim()).filter(Boolean)
                        : [],
                    resumeFile: null,
                    resume: row.resume || "",
                    fileId: row.fileId,
                    duplicate: false,
                };
                const errors = validateRow(mapped, role);
                const updatedRow = { ...mapped, id: row.id, isLoading: false, errors, status: deriveStatus(errors, false) };
                setData((prev) => prev.map((r) => r.id === row.id ? updatedRow : r));
            } else {
                throw new Error("Extraction returned no data");
            }
        } catch (e) {
            setData((prev) => prev.map((r) =>
                r.id === row.id ? { ...r, isLoading: false, status: "error" } : r
            ));
            toast.current?.show({
                severity: "error",
                summary: `Failed extracting resume for ${row.name || ""}`,
                detail: e.message || "Extraction failed",
                life: 4000,
            });
        }
    };

    // --- Close ---
    const handleClose = () => {
        setData([]);
        setFiles([]);
        resetMockState();
        setIsVisible(false);
    };

    return (
        <>
            <Toast ref={toast} position="top-right" />

            {/* Demo launcher — includes the role switcher */}
            <div className="d-flex align-items-center gap-2 flex-wrap">
                <Button
                    label="Add Profile"
                    icon="pi pi-plus"
                    className="p-button-primary"
                    onClick={() => setIsVisible(true)}
                />
                <div className="d-flex align-items-center gap-2 px-2 py-1 rounded"
                    style={{ background: "#fff3cd", border: "1px solid #ffc107", fontSize: "12px" }}>
                    <span style={{ fontWeight: 600, color: "#856404" }}>DEMO</span>
                    <span style={{ color: "#856404" }}>Role:</span>
                    <Dropdown
                        value={role}
                        options={ROLE_OPTIONS}
                        onChange={(e) => setRole(e.value)}
                        style={{ fontSize: "12px", minWidth: "80px" }}
                        className="p-inputtext-sm"
                    />
                </div>
            </div>

            {/* Main Dialog */}
            <Dialog
                maximizable
                header={
                    <div className="d-flex justify-content-between align-items-center w-100">
                        <div className="d-flex align-items-center gap-2">
                            <h6 className="m-0">
                                Candidate Review <span className="text-muted">— {jobcode}</span>
                                {data.length > 0 && (
                                    <span className="badge bg-primary ms-2">{data.length}</span>
                                )}
                            </h6>
                            <span className="badge ms-1"
                                style={{ background: "#ffc107", color: "#333", fontSize: "10px", verticalAlign: "middle" }}>
                                DEMO · {role}
                            </span>
                        </div>
                        <Button
                            label="Upload Resumes"
                            icon="pi pi-upload"
                            className="p-button-dark p-button-sm me-2"
                            onClick={() => setUploadModal(true)}
                        />
                    </div>
                }
                visible={isVisible}
                style={{ width: "95vw" }}
                onHide={handleClose}
            >
                {/* Demo hint strip */}
                <div className="mb-2 px-2 py-1 rounded small"
                    style={{ background: "#e8f4fd", border: "1px solid #bee5f7", color: "#0c5460" }}>
                    <strong>Demo tip:</strong> Click <em>Upload Resumes</em>, select any PDF/DOC files, then
                    click <strong>Upload</strong> and <strong>Parse Resumes</strong>. Candidates cycle through
                    6 mock profiles — the 3rd upload intentionally has missing fields to demonstrate validation.
                    Switch <em>Role</em> to <strong>PMG</strong> to see the vendor selection flow.
                </div>

                <CandidateTable
                    data={data}
                    saveRow={saveRow}
                    handleDeleteClick={handleDeleteClick}
                    handleReUpload={handleReUpload}
                    locationOptions={locationOptions}
                    primarySkillsOptions={primarySkillsOptions}
                    vendorList={vendorList}
                    role={role}
                    toastRef={toast}
                />
            </Dialog>

            <UploadDialog
                visible={uploadModal}
                onHide={() => setUploadModal(false)}
                files={files}
                handleFileSelect={handleFileSelect}
                removeFile={removeFile}
                onUpload={handleUpload}
                onParse={handleParse}
                uploading={uploading}
                role={role}
                vendorList={vendorList}
                selectedVendor={selectedVendor}
                onVendorChange={setSelectedVendor}
            />

            <DeleteConfirmDialog
                visible={deleteModal}
                onHide={() => setDeleteModal(false)}
                deleteRow={deleteRow}
                onConfirm={confirmDelete}
            />
        </>
    );
};

export default AddProfileDemo;
