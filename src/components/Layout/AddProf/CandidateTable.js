import React, { useState, useEffect, useMemo } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { AutoComplete } from "primereact/autocomplete";
import { StatusCell } from "./StatusCell";
import { ResumeCell } from "./ResumeCell";
import { isRowEditable, validateRow } from "./validators";


const shouldAutoEdit = (row) => !row.applicationCode && !row.isLoading;

export const CandidateTable = ({
    data, handleDeleteClick, handleReUpload, saveRow,
    locationOptions, primarySkillsOptions, vendorList, role, toastRef
}) => {
    const [rowFormData, setRowFormData] = useState({});
    const [editErrors, setEditErrors] = useState({});
    const [skillSuggestions, setSkillSuggestions] = useState({});

    // Seed rowFormData when an editable row appears; clean up rows removed from data
    useEffect(() => {
        if (!data?.length) return;
        setRowFormData(prev => {
            const next = { ...prev };
            data.forEach(row => {
                if (shouldAutoEdit(row) && !next[row.id]) {
                    next[row.id] = { ...row };
                }
            });
            Object.keys(next).forEach(id => {
                if (!data.find(r => String(r.id) === String(id))) delete next[id];
            });
            return next;
        });
        setSkillSuggestions(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(id => {
                if (!data.find(r => String(r.id) === String(id))) delete next[id];
            });
            return next;
        });
    }, [data]);

    // Merge rowFormData into DataTable rows — body templates read from this, so they always
    // reflect the latest user input without relying on PrimeReact's internal edit state.
    const displayData = useMemo(() => (
        [...(data ?? [])].map(row => {
            const fd = rowFormData[row.id];
            return fd ? { ...row, ...fd } : row;
        }).sort((a, b) => shouldAutoEdit(a) - shouldAutoEdit(b)).reverse()
    ), [data, rowFormData]);

    const handleFieldChange = (rowId, field, value) => {
        setRowFormData(prev => ({
            ...prev,
            [rowId]: { ...prev[rowId], [field]: value },
        }));
        setEditErrors(prev => {
            if (prev[rowId]?.[field]) {
                const updated = { ...prev[rowId] };
                delete updated[field];
                return { ...prev, [rowId]: updated };
            }
            return prev;
        });
    };

    const handleSaveClick = async (row) => {
        const errors = validateRow(row, role);
        if (Object.keys(errors).length > 0) {
            setEditErrors(prev => ({ ...prev, [row.id]: errors }));
            toastRef?.current?.show({ severity: "warn", summary: "Validation errors", detail: "Fix highlighted fields before saving", life: 2000 });
            return;
        }
        setEditErrors(prev => { const n = { ...prev }; delete n[row.id]; return n; });
        setRowFormData(prev => { const n = { ...prev }; delete n[row.id]; return n; });
        setSkillSuggestions(prev => { const n = { ...prev }; delete n[row.id]; return n; });
        await saveRow(row);
    };

    // --- Inline cell renderers (editor shown only when shouldAutoEdit) ---

    const nameCell = (row) => {
        if (row.isLoading) return (
            <div className="d-flex align-items-center gap-2" style={{ minWidth: '220px' }}>
                <i className="pi pi-spin pi-spinner text-primary"></i>
                <span className="text-muted small">Parsing...</span>
            </div>
        );
        if (!shouldAutoEdit(row)) return (
            <div className="fw-bold" style={{ minWidth: '80px' }}>{row.name || "Unknown"}</div>
        );
        const e = editErrors[row.id]?.name;
        const val = row.name ?? "";
        return (
            <div style={{ minWidth: '160px' }}>
                <input
                    className={`form-control form-control-sm ${e ? 'is-invalid' : ''}`}
                    value={val}
                    onChange={ev => handleFieldChange(row.id, "name", ev.target.value)}
                />
                {e && <small className="text-danger">{e}</small>}
            </div>
        );
    };

    const textCell = (row, field, type = "text", inputStyle = {}) => {
        if (row.isLoading) return <span className="text-muted">-</span>;
        if (!shouldAutoEdit(row)) return <span>{row[field] || "-"}</span>;
        const e = editErrors[row.id]?.[field];
        return (
            <div>
                <input
                    type={type}
                    className={`form-control form-control-sm ${e ? 'is-invalid' : ''}`}
                    style={inputStyle}
                    value={row[field] ?? ""}
                    onChange={ev => handleFieldChange(row.id, field, ev.target.value)}
                />
                {e && <small className="text-danger">{e}</small>}
            </div>
        );
    };

    const dropdownCell = (row, field, options, optionLabel, errKey) => {
        if (row.isLoading) return <span className="text-muted">-</span>;
        if (!shouldAutoEdit(row)) return <span>{row[field]?.title || row[field]?.name || "-"}</span>;
        const e = editErrors[row.id]?.[errKey || field];
        return (
            <div>
                <Dropdown
                    value={row[field] || null}
                    options={options || []}
                    optionLabel={optionLabel}
                    onChange={ev => handleFieldChange(row.id, field, ev.value)}
                    placeholder="Select..."
                    className={`form-control-sm ${e ? 'p-invalid' : ''}`}
                    style={{ minWidth: '140px' }}
                    filter
                />
                {e && <small className="text-danger">{e}</small>}
            </div>
        );
    };

    const numberUnitCell = (row, valueField, unitField, errKey, compact = false) => {
        if (row.isLoading) return <span className="text-muted">-</span>;
        const unit = row[unitField]?.name || row[unitField] || "";
        if (!shouldAutoEdit(row)) {
            const val = row[valueField];
            return <span>{val != null ? `${val} ${unit}` : "-"}</span>;
        }
        const e = editErrors[row.id]?.[errKey];
        return (
            <div>
                <div className="d-flex gap-1 align-items-center">
                    <InputNumber
                        value={row[valueField] === "" ? null : row[valueField]}
                        onValueChange={v => handleFieldChange(row.id, valueField, v.value)}
                        className="form-control-sm"
                        style={compact ? { width: '55px' } : { minWidth: '70px', flex: 1 }}
                        min={0}
                        useGrouping={false}
                        invalid={!!e}
                    />
                    <span className="text-muted small px-1">{unit}</span>
                </div>
                {e && <small className="text-danger">{e}</small>}
            </div>
        );
    };

    const numberCell = (row, field, errKey, inputProps) => {
        if (row.isLoading) return <span className="text-muted">-</span>;
        if (!shouldAutoEdit(row)) return <span>{row[field] ?? "-"}</span>;
        const e = editErrors[row.id]?.[errKey];
        return (
            <div>
                <InputNumber
                    value={row[field] === "" ? null : row[field]}
                    onValueChange={v => handleFieldChange(row.id, field, v.value)}
                    className={`form-control-sm ${e ? 'p-invalid' : ''}`}
                    style={{ minWidth: '75px' }}
                    {...inputProps}
                />
                {e && <small className="text-danger">{e}</small>}
            </div>
        );
    };

    const skillsCell = (row) => {
        if (row.isLoading) return <span className="text-muted">-</span>;
        const skills = Array.isArray(row.skills) ? row.skills : [];

        if (!shouldAutoEdit(row)) {
            if (!skills.length) return <span className="text-muted">-</span>;
            return (
                <div className="d-flex flex-wrap gap-1">
                    {skills.map((s, i) => (
                        <span key={i} className="badge bg-secondary" style={{ fontSize: '11px' }}>{s}</span>
                    ))}
                </div>
            );
        }

        const searchSkills = (e) => {
            const query = e.query.toLowerCase();
            setSkillSuggestions(prev => ({
                ...prev,
                [row.id]: (primarySkillsOptions || [])
                    .filter(s => s.toLowerCase().includes(query) && !skills.includes(s))
                    .sort((a, b) => a > b ? 1 : -1),
            }));
        };

        const addSkill = (skill) => {
            if (skill && !skills.includes(skill)) {
                handleFieldChange(row.id, "skills", [...skills, skill]);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === "Enter" && e.target.value.trim()) {
                e.preventDefault();
                addSkill(e.target.value.trim());
                e.target.value = "";
            }
        };

        return (
            <div style={{ minWidth: '200px' }}>
                <AutoComplete
                    value={skills}
                    multiple
                    completeMethod={searchSkills}
                    suggestions={skillSuggestions[row.id] || []}
                    onChange={e => handleFieldChange(row.id, "skills", e.value)}
                    onSelect={e => addSkill(e.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={skills.length ? "" : "Type to search or add"}
                />
            </div>
        );
    };

    const actionsBody = (row) => {
        if (row.isLoading) return null;
        if (shouldAutoEdit(row)) {
            return (
                <div className="d-flex align-items-center gap-2">
                    <button type="button" onClick={() => handleSaveClick(row)}
                        className="btn btn-sm btn-success border-0 p-1" title="Save Candidate">
                        <i className="pi pi-save"></i>
                    </button>
                    <button type="button" onClick={() => handleDeleteClick?.(row)}
                        className="btn btn-sm btn-outline-danger border-0 p-1" title="Delete Candidate">
                        <i className="pi pi-trash"></i>
                    </button>
                </div>
            );
        }
        return (
            <div className="d-flex align-items-center gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary border-0 p-1" disabled>
                    <i className="pi pi-pencil"></i>
                </button>
                <button type="button" onClick={() => handleDeleteClick?.(row)}
                    className="btn btn-sm btn-outline-danger border-0 p-1" title="Delete Candidate">
                    <i className="pi pi-trash"></i>
                </button>
                {handleReUpload && (
                    <button type="button" onClick={() => handleReUpload(row)}
                        className="btn btn-sm btn-outline-secondary border-0 p-1" title="Re-upload Resume">
                        <i className="pi pi-refresh"></i>
                    </button>
                )}
            </div>
        );
    };

    return (
        <div>
            <DataTable
                value={displayData}
                dataKey="id"
                scrollable
                scrollHeight="flex"
                className="datatable-scroll"
                tableStyle={{ minWidth: '1500px' }}
                emptyMessage="No candidates yet. Upload resumes to get started."
                rowClassName={(row) => {
                    if (row.status === "missing") return "row-error";
                    if (row.status === "duplicate") return "row-warning";
                    if (!isRowEditable(row)) return "row-locked";
                    return "";
                }}
            >
                <Column header="Full Name"     style={{ minWidth: '160px' }} body={nameCell} />
                <Column header="Email"         style={{ minWidth: '200px' }} body={row => textCell(row, "email", "email", { minWidth: '185px' })} />
                <Column header="Contact"       style={{ minWidth: '150px' }} body={row => textCell(row, "contact", "text", { minWidth: '135px' })} />
                <Column header="Location"      style={{ minWidth: '160px' }} body={row => dropdownCell(row, "location", locationOptions, "title", "location")} />
                <Column header="Total Exp."    style={{ minWidth: '120px' }} body={row => numberUnitCell(row, "totalExpValue", "totalExpUnit", "totalExp", true)} />
                <Column header="Relevant Exp." style={{ minWidth: '130px' }} body={row => numberUnitCell(row, "relevantExpValue", "relevantExpUnit", "relevantExp", true)} />
                <Column header="Notice Period" style={{ minWidth: '130px' }} body={row => numberUnitCell(row, "noticePeriodValue", "noticePeriodUnit", "noticePeriod", true)} />
                <Column header="RateCard"      style={{ minWidth: '110px' }} body={row => numberCell(row, "rateCardValue", "rateCard", { min: 0, prefix: "₹" })} />
                {role === "PMG" && (
                    <Column header="Vendor" style={{ minWidth: '140px' }} body={row => <span className="badge bg-info text-dark">{row.vendor?.title || "-"}</span>} />
                )}
                <Column header="Skills"  style={{ minWidth: '220px' }} body={skillsCell} />
                <Column header="Status"  style={{ minWidth: '100px' }} body={row => <StatusCell row={row} />} />
                <Column header="Resume"  style={{ minWidth: '120px' }} body={row => <ResumeCell row={row} toastRef={toastRef} />} />
                <Column header="Actions" style={{ minWidth: '100px' }} body={actionsBody} />
            </DataTable>
        </div>
    );
};
