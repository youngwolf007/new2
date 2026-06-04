import React, { useState, useCallback, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { StatusCell } from "./StatusCell";
import { ResumeCell } from "./ResumeCell";
import { isRowEditable, validateRow } from "./validators";

const EXP_UNITS = [
  { name: "Year", code: "Year" },
  { name: "Month", code: "Month" }
];

const NOTICE_UNITS = [
  { name: "Day", code: "Day" },
  { name: "Week", code: "Week" }
];

const SkillsBody = ({ row }) => {
  const skills = Array.isArray(row.skills) ? row.skills : [];
  if (!skills.length) return <span className="text-muted">-</span>;
  return (
    <div className="d-flex flex-wrap gap-1">
      {skills.map((s, i) => (
        <span key={i} className="badge bg-secondary" style={{ fontSize: "11px" }}>
          {s}
        </span>
      ))}
    </div>
  );
};

const NameBody = ({ row }) => {
  if (row.isLoading) {
    return (
      <div className="d-flex align-items-center gap-2" style={{ minWidth: "180px" }}>
        <i className="pi pi-spin pi-spinner text-primary"></i>
        <span className="text-muted small">Parsing...</span>
      </div>
    );
  }

  const initials = row.name
    ? row.name.split(" ").map((n) => n[0]).join("").toUpperCase()
    : "NA";

  return (
    <div className="d-flex align-items-start gap-2" style={{ minWidth: "180px" }}>
      <div className="avatar" style={{ flexShrink: 0 }}>
        {initials}
      </div>
      <div className="fw-bold" style={{ minWidth: "80px" }}>
        {row.name || "Unknown"}
      </div>
    </div>
  );
};

const displayValue = (row, valueField, unitField) => {
  const val = row[valueField];
  const unit = row[unitField]?.name || row[unitField];
  return val !== null && val !== undefined ? `${val} ${unit || ""}` : "-";
};

// Single source of truth: row is auto-editable if it has no applicationCode and is not loading
const shouldAutoEdit = (row) => !row.applicationCode && !row.isLoading;

export const CandidateTable = ({
  data,
  handleDeleteClick,
  handleReUpload,
  saveRow,
  locationOptions,
  role,
  toastRef
}) => {
  const [editingRows, setEditingRows] = useState({});
  const [editErrors, setEditErrors] = useState({});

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

  // --- Editors ---

  const nameEditor = useCallback((options) => {
    const errors = editErrors[options.rowData.id] || {};
    const initials = options.value
      ? options.value.split(" ").map((n) => n[0]).join("").toUpperCase()
      : "NA";

    return (
      <div className="d-flex align-items-start gap-2" style={{ minWidth: "180px" }}>
        <div className="avatar" style={{ flexShrink: 0, marginTop: "6px" }}>
          {initials}
        </div>
        <div style={{ minWidth: "80px", width: "100%" }}>
          <input
            className={`form-control form-control-sm ${errors.name ? "is-invalid" : ""}`}
            value={options.value ?? ""}
            onChange={(e) => options.editorCallback(e.target.value)}
          />
          {errors.name && <small className="text-danger">{errors.name}</small>}
        </div>
      </div>
    );
  }, [editErrors]);

  const textEditor = useCallback((options, err) => {
    return (
      <div>
        <input
          className={`form-control form-control-sm ${err ? "is-invalid" : ""}`}
          value={options.value ?? ""}
          onChange={(e) => options.editorCallback(e.target.value)}
        />
        {err && <small className="text-danger">{err}</small>}
      </div>
    );
  }, []);

  const numberEditor = useCallback((options, err, props) => {
    return (
      <div>
        <InputNumber
          value={options.value}
          onValueChange={(val) => options.editorCallback(val.value)}
          className={`form-control-sm ${err ? "p-invalid" : ""}`}
          style={{ minWidth: "100px" }}
          {...props}
        />
        {err && <small className="text-danger">{err}</small>}
      </div>
    );
  }, []);

  const numberUnitEditor = useCallback((options, valueField, unitField, units, err) => {
    const row = options.rowData;
    return (
      <div>
        <div className="d-flex gap-1 align-items-center">
          <InputNumber
            value={row[valueField]}
            onValueChange={(v) => {
              options.editorCallback({ ...row, [valueField]: v.value });
            }}
            className="form-control-sm"
            style={{ minWidth: "60px", flex: 1 }}
            min={0}
            useGrouping={false}
            invalid={!!err}
          />
          <Dropdown
            value={row[unitField]?.code || row[unitField]}
            options={units}
            optionLabel="name"
            optionValue="code"
            onChange={(e) => {
              options.editorCallback({ ...row, [unitField]: e.value });
            }}
            className="p-inputtext-sm"
            style={{ minWidth: "80px" }}
          />
        </div>
        {err && <small className="text-danger d-block mt-1">{err}</small>}
      </div>
    );
  }, []);

  const dropdownEditor = useCallback((options, list, optionLabel = "name") => {
    return (
      <Dropdown
        value={options.value}
        options={list}
        optionLabel={optionLabel}
        optionValue="id"
        onChange={(e) => options.editorCallback(e.value)}
        placeholder="Select"
        className="w-100 p-inputtext-sm"
      />
    );
  }, []);

  // --- Row edit change: prevent read-only rows from entering edit mode ---
  const onRowEditChange = (e) => {
    const filtered = {};
    Object.keys(e.data).forEach((id) => {
      const row = data.find((r) => String(r.id) === String(id));
      if (row && shouldAutoEdit(row)) {
        filtered[id] = true;
      }
    });
    setEditingRows(filtered);
  };

  // --- Manual save handler ---
  const handleSaveClick = async (rowData) => {
    if (typeof validateRow === "function") {
      const errors = validateRow(rowData);
      if (errors && Object.keys(errors).length > 0) {
        setEditErrors((prev) => ({ ...prev, [rowData.id]: errors }));
        return;
      }
    }
    setEditErrors((prev) => {
      const updated = { ...prev };
      delete updated[rowData.id];
      return updated;
    });
    if (saveRow) {
      await saveRow(rowData);
    }
  };

  // --- Actions column ---
  const actionBodyTemplate = (rowData) => {
    if (rowData.isLoading) return null;

    if (shouldAutoEdit(rowData)) {
      return (
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveClick(rowData)}
            className="btn btn-sm btn-success border-0 p-1"
            title="Save Candidate"
          >
            <i className="pi pi-save"></i>
          </button>
          <button
            type="button"
            onClick={() => handleDeleteClick?.(rowData)}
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
          onClick={() => handleDeleteClick?.(rowData)}
          className="btn btn-sm btn-outline-danger border-0 p-1"
          title="Delete Candidate"
        >
          <i className="pi pi-trash"></i>
        </button>
        {handleReUpload && (
          <button
            type="button"
            onClick={() => handleReUpload(rowData)}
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
    <div className="card candidate-table-wrapper w-100 mt-3 shadow-sm border-0">
      <DataTable
        value={[...(data ?? [])].sort((a, b) => shouldAutoEdit(a) - shouldAutoEdit(b)).reverse()}
        editMode="row"
        editingRows={editingRows}
        onRowEditChange={onRowEditChange}
        dataKey="id"
        responsiveLayout="scroll"
        className="p-datatable-sm p-datatable-gridlines headers-custom"
        emptyMessage="No candidates matching records found."
      >
        <Column
          field="name"
          header="Full Name"
          body={(row) => <NameBody row={row} />}
          editor={(options) => nameEditor(options)}
          sortable
        />

        <Column
          field="contact"
          header="Contact"
          body={(row) => row.isLoading ? "-" : (row.contact || <span className="text-muted">-</span>)}
          editor={(options) =>
            textEditor(options, editErrors[options.rowData.id]?.contact)
          }
        />

        <Column
          field="locationId"
          header="Location"
          body={(row) =>
            locationOptions?.find((l) => l.id === row.locationId)?.name || "-"
          }
          editor={(options) => dropdownEditor(options, locationOptions)}
        />

        <Column
          field="totalExp"
          header="Total Exp."
          body={(row) => displayValue(row, "totalExpValue", "totalExpUnit")}
          editor={(options) =>
            numberUnitEditor(
              options,
              "totalExpValue",
              "totalExpUnit",
              EXP_UNITS,
              editErrors[options.rowData.id]?.totalExp
            )
          }
        />

        <Column
          field="relevantExp"
          header="Relevant Exp."
          body={(row) => displayValue(row, "relevantExpValue", "relevantExpUnit")}
          editor={(options) =>
            numberUnitEditor(
              options,
              "relevantExpValue",
              "relevantExpUnit",
              EXP_UNITS,
              editErrors[options.rowData.id]?.relevantExp
            )
          }
        />

        <Column
          field="noticePeriod"
          header="Notice Period"
          body={(row) => displayValue(row, "noticeValue", "noticeUnit")}
          editor={(options) =>
            numberUnitEditor(
              options,
              "noticeValue",
              "noticeUnit",
              NOTICE_UNITS,
              editErrors[options.rowData.id]?.noticePeriod
            )
          }
        />

        <Column
          field="rateCard"
          header="Rate Card"
          body={(row) => row.rateCard != null ? `₹${row.rateCard.toLocaleString()}` : "-"}
          editor={(options) =>
            numberEditor(options, editErrors[options.rowData.id]?.rateCard, { min: 0 })
          }
        />

        <Column
          field="skills"
          header="Skills"
          body={(row) => <SkillsBody row={row} />}
        />

        <Column
          field="status"
          header="Status"
          body={(row) => (
            <StatusCell row={row} role={role} toastRef={toastRef} />
          )}
        />

        <Column
          header="Resume"
          body={(row) => <ResumeCell row={row} />}
        />

        <Column
          header="Actions"
          body={actionBodyTemplate}
          headerStyle={{ width: "8rem" }}
          bodyStyle={{ textAlign: "center" }}
        />
      </DataTable>
    </div>
  );
};
