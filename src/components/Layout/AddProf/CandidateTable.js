import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { StatusCell } from "./StatusCell";
import { ResumeCell } from "./ResumeCell";
import { isRowEditable, validateRow } from "./validators";

const EXP_UNITS = [{ name: "Year", code: "Year" }, { name: "Month", code: "Month" }];
const NOTICE_UNITS = [{ name: "Day", code: "Day" }, { name: "Week", code: "Week" }];

const SkillsBody = ({ row }) => {
    const skills = Array.isArray(row.skills) ? row.skills : [];
    if (!skills.length) return <span className="text-muted">-</span>;
    return (
        <div className="d-flex flex-wrap gap-1">
            {skills.map((s, i) => (
                <span key={i} className="badge bg-secondary" style={{ fontSize: '11px' }}>{s}</span>
            ))}
        </div>
    );
};

const NameBody = ({ row }) => {
    if (row.isLoading) {
        return (
            <div className="d-flex align-items-center gap-2" style={{ minWidth: '220px' }}>
                <i className="pi pi-spin pi-spinner text-primary"></i>
                <span className="text-muted small">Parsing...</span>
            </div>
        );
    }
    const initials = row.name ? row.name.split(" ").map((n) => n[0]).join("").toUpperCase() : "NA";
    return (
        <div className="d-flex align-items-start gap-2" style={{ minWidth: '220px' }}>
            <div className="fw-bold" style={{ minWidth: '80px' }}>{row.name || "Unknown"}</div>
        </div>
    );
};

const displayValue = (row, valueField, unitField) => {
    const val = row[valueField];
    const unit = row[unitField]?.name || row[unitField];
    return val != null ? `${val} ${unit}` : "-";
};

const shouldAutoEdit = (row) => !row.applicationCode && !row.isLoading;

export const CandidateTable = ({
    data, handleDeleteClick, handleReUpload, saveRow,
    locationOptions, vendorList, role, toastRef
}) => {
    const [editingRows, setEditingRows] = useState({});
    const [editErrors, setEditErrors] = useState({});
    // Per-row form state — mirrors Form.js's profileData pattern
    const [rowFormData, setRowFormData] = useState({});

    // Auto-seed editingRows: rows without applicationCode enter edit mode automatically
    useEffect(() => {
        if (!data?.length) return;
        setEditingRows((prev) => {
            const next = { ...prev };
            data.forEach((row) => {
                if (shouldAutoEdit(row)) {
                    next[row.id] = true;
                } else {
                    delete next[row.id];
                }
            });
            return next;
        });
    }, [data]);

    // Seed rowFormData when a row enters edit mode
    useEffect(() => {
        setRowFormData(prev => {
            const next = { ...prev };
            Object.keys(editingRows).forEach(id => {
                if (!next[id]) {
                    const row = data.find(r => String(r.id) === String(id));
                    if (row) next[id] = { ...row };
                }
            });
            // Clean up entries for rows no longer in data
            Object.keys(next).forEach(id => {
                if (!data.find(r => String(r.id) === String(id))) delete next[id];
            });
            return next;
        });
    }, [editingRows, data]);

    // Unified field change handler — mirrors Form.js's handleInputChange
    const handleFieldChange = (rowId, field, value) => {
        setRowFormData(prev => ({
            ...prev,
            [rowId]: { ...prev[rowId], [field]: value }
        }));
        // Clear field-level error on change
        setEditErrors(prev => {
            const rowErrs = prev[rowId];
            if (rowErrs && rowErrs[field]) {
                const updated = { ...rowErrs };
                delete updated[field];
                return { ...prev, [rowId]: updated };
            }
            return prev;
        });
    };

    // --- Editor renderers — read from rowFormData, write via handleFieldChange ---
    // Defined as plain functions (not useCallback) so they always capture latest rowFormData

    const nameEditor = (options) => {
        const fd = rowFormData[options.rowData.id] || {};
        const errors = editErrors[options.rowData.id] || {};
        const val = fd.name ?? options.value ?? "";
        const initials = val ? val.split(" ").map((n) => n[0]).join("").toUpperCase() : "NA";
        return (
            <div className="d-flex align-items-start gap-2" style={{ minWidth: '220px' }}>
                <div className="avatar" style={{ flexShrink: 0, marginTop: '6px' }}>{initials}</div>
                <div style={{ minWidth: '80px', width: '100%' }}>
                    <input
                        className={`form-control form-control-sm ${errors.name ? 'is-invalid' : ''}`}
                        value={val}
                        onChange={(e) => handleFieldChange(options.rowData.id, "name", e.target.value)}
                    />
                    {errors.name && <small className="text-danger">{errors.name}</small>}
                </div>
            </div>
        );
    };

    const textEditor = (options, err) => (
        <div>
            <input
                className={`form-control form-control-sm ${err ? 'is-invalid' : ''}`}
                type={options.type}
                value={(rowFormData[options.rowData.id] || {})[options.field] ?? options.value ?? ""}
                onChange={(e) => handleFieldChange(options.rowData.id, options.field, e.target.value)}
            />
            {err && <small className="text-danger">{err}</small>}
        </div>
    );

    const numberEditor = (options, err, props) => {
        const fd = rowFormData[options.rowData.id] || {};
        const val = fd[options.field] ?? options.value;
        return (
            <div>
                <InputNumber
                    value={val === "" ? null : val}
                    onValueChange={(v) => handleFieldChange(options.rowData.id, options.field, v.value)}
                    className={`form-control-sm ${err ? 'p-invalid' : ''}`}
                    style={{ minWidth: '100px' }}
                    {...props}
                />
                {err && <small className="text-danger">{err}</small>}
            </div>
        );
    };

    const numberUnitEditor = (options, valueField, unitField, units, err) => {
        const fd = rowFormData[options.rowData.id] || {};
        const row = options.rowData;
        const val = fd[valueField] ?? row[valueField];
        const unit = fd[unitField] ?? row[unitField];
        return (
            <div>
                <div className="d-flex gap-1 align-items-center">
                    <InputNumber
                        value={val === "" ? null : val}
                        onValueChange={(v) => handleFieldChange(options.rowData.id, valueField, v.value)}
                        className="form-control-sm"
                        style={{ minWidth: '70px', flex: 1 }}
                        min={0}
                        useGrouping={false}
                        invalid={!!err}
                    />
                    <Dropdown
                        value={unit}
                        options={units}
                        optionLabel="name"
                        onChange={(e) => handleFieldChange(options.rowData.id, unitField, e.value)}
                        className="form-control-sm"
                        style={{ minWidth: '80px', flexShrink: 0 }}
                    />
                </div>
                {err && <small className="text-danger">{err}</small>}
            </div>
        );
    };

    const dropdownEditor = (options, listOptions, err) => (
        <div>
            <Dropdown
                value={(rowFormData[options.rowData.id] || {})[options.field] || options.value || null}
                options={listOptions || []}
                optionLabel="title"
                onChange={(e) => handleFieldChange(options.rowData.id, options.field, e.value)}
                placeholder="Select..."
                className={`form-control-sm ${err ? 'p-invalid' : ''}`}
                style={{ minWidth: '140px' }}
                filter
            />
            {err && <small className="text-danger">{err}</small>}
        </div>
    );

    const handleSaveClick = async (rowData) => {
        const rowId = rowData.id;
        const fd = rowFormData[rowId];
        if (!fd) {
            toastRef?.current?.show({ severity: "warn", summary: "No form data", detail: "Row form data not found", life: 2000 });
            return;
        }
        const errors = validateRow(fd, role);
        if (Object.keys(errors).length > 0) {
            setEditErrors(prev => ({ ...prev, [rowId]: errors }));
            toastRef?.current?.show({
                severity: "warn",
                summary: "Validation errors",
                detail: "Fix highlighted fields before saving",
                life: 2000,
            });
            return;
        }
        setEditErrors(prev => { const n = { ...prev }; delete n[rowId]; return n; });
        setRowFormData(prev => { const n = { ...prev }; delete n[rowId]; return n; });
        await saveRow(fd);
    };

    const actionsBody = (row) => {
        if (row.isLoading) return null;

        if (shouldAutoEdit(row)) {
            return (
                <div className="d-flex align-items-center gap-2">
                    <button
                        type="button"
                        onClick={() => handleSaveClick(row)}
                        className="btn btn-sm btn-success border-0 p-1"
                        title="Save Candidate"
                    >
                        <i className="pi pi-save"></i>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleDeleteClick?.(row)}
                        className="btn btn-sm btn-outline-danger border-0 p-1"
                        title="Delete Candidate"
                    >
                        <i className="pi pi-trash"></i>
                    </button>
                </div>
            );
        }

        return (
            <div className="d-flex align-items-center gap-2">
                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary border-0 p-1"
                    disabled
                    title="Editing not available"
                >
                    <i className="pi pi-pencil"></i>
                </button>
                <button
                    type="button"
                    onClick={() => handleDeleteClick?.(row)}
                    className="btn btn-sm btn-outline-danger border-0 p-1"
                    title="Delete Candidate"
                >
                    <i className="pi pi-trash"></i>
                </button>
                {handleReUpload && (
                    <button
                        type="button"
                        onClick={() => handleReUpload(row)}
                        className="btn btn-sm btn-outline-secondary border-0 p-1"
                        title="Re-upload Resume"
                    >
                        <i className="pi pi-refresh"></i>
                    </button>
                )}
            </div>
        );
    };

    return (
        <div>
            <DataTable
                value={[...(data ?? [])].sort((a, b) => shouldAutoEdit(a) - shouldAutoEdit(b)).reverse()}
                dataKey="id"
                editMode="row"
                editingRows={editingRows}
                responsiveLayout="scroll"
                className="datatable-scroll"
                emptyMessage="No candidates yet. Upload resumes to get started."
                rowClassName={(row) => {
                    if (row.status === "missing") return "row-error";
                    if (row.status === "duplicate") return "row-warning";
                    if (!isRowEditable(row)) return "row-locked";
                    return "";
                }}
            >
                <Column
                    header="Full Name"
                    field="name"
                    body={(row) => <NameBody row={row} />}
                    editor={(options) => nameEditor(options)}
                />

                <Column
                    header="Email"
                    field="email"
                    body={(row) => <span>{row.email || "-"}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.email;
                        return textEditor({ ...options, type: "email" }, err);
                    }}
                />
                <Column
                    header="Contact"
                    field="contact"
                    body={(row) => <span>{row.contact || "-"}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.contact;
                        return textEditor(options, err);
                    }}
                />
                <Column
                    header="Location"
                    field="location"
                    body={(row) => <span>{row.location?.title || row.location?.name || "-"}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.location;
                        return dropdownEditor(options, locationOptions, err);
                    }}
                />
                <Column
                    header="Total Exp."
                    body={(row) => <span>{displayValue(row, "totalExpValue", "totalExpUnit")}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.totalExp;
                        return numberUnitEditor(options, "totalExpValue", "totalExpUnit", EXP_UNITS, err);
                    }}
                />
                <Column
                    header="Relevant Exp."
                    body={(row) => <span>{displayValue(row, "relevantExpValue", "relevantExpUnit")}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.relevantExp;
                        return numberUnitEditor(options, "relevantExpValue", "relevantExpUnit", EXP_UNITS, err);
                    }}
                />
                <Column
                    header="Notice Period"
                    body={(row) => <span>{displayValue(row, "noticePeriodValue", "noticePeriodUnit")}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.noticePeriod;
                        return numberUnitEditor(options, "noticePeriodValue", "noticePeriodUnit", NOTICE_UNITS, err);
                    }}
                />
                <Column
                    header="RateCard"
                    field="rateCardValue"
                    body={(row) => <span>{row.rateCardValue ?? "-"}</span>}
                    editor={(options) => {
                        const err = editErrors[options.rowData.id]?.rateCard;
                        return numberEditor(options, err, { min: 0, prefix: "\u20B9" });
                    }}
                />
                {role === "PMG" && (
                    <Column
                        header="Vendor"
                        body={(row) => <span className="badge bg-info text-dark">{row.vendor?.title || "-"}</span>}
                    />
                )}
                <Column header="Skills" body={(row) => <SkillsBody row={row} />} />
                <Column header="Status" body={(row) => <StatusCell row={row} />} />
                <Column header="Resume" body={(row) => <ResumeCell row={row} toastRef={toastRef} />} />
                <Column header="Actions" body={actionsBody} />
            </DataTable>
        </div>
    );
};
