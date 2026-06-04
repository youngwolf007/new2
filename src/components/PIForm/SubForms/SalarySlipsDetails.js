import React, { useEffect, useState } from "react";
import * as Yup from "yup";
import { FieldArray, useFormikContext } from "formik";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import {
  FileEarmarkTextFill,
  PlusCircle,
  PencilSquare,
  Trash,
} from "react-bootstrap-icons";
import { months } from "../../../utils/Constant";
import { confirmDialog } from "primereact/confirmdialog";
import AddSalarySlipModal from "./AddSalarySlipModal";
import FileUploadField from "../FileUploader";

const SalarySlipsDetails = ({
  readOnly,
  formConfig,
  mode = "fill",
  onFileDownload,
  onFileView,
  onUpdateForm,
  onCollectionModalSubmit,
}) => {
  const { values, setFieldValue } = useFormikContext();
  const [showModal, setShowModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingData, setEditingData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // const [currentSlipNumber, setCurrentSlipNumber] = useState(1);

  // Initialize SalarySlips array if it doesn't exist
  useEffect(() => {
    if (!!readOnly) return;
    if (!values.SalarySlips || !Array.isArray(values.SalarySlips)) {
      setFieldValue("SalarySlips", []);
      return;
    }
  }, [values.SalarySlips, setFieldValue]);

  const handleAddClick = () => {
    setEditingIndex(null);
    setEditingData(null);
    // setCurrentSlipNumber((values.SalarySlips?.length || 0) + 1);
    setShowModal(true);
  };

  const handleEditClick = (index) => {
    setEditingIndex(index);
    setEditingData(values.SalarySlips[index]);
    // setCurrentSlipNumber(index + 1);
    setShowModal(true);
  };

  const handleModalSubmit = async (
    formData,
    documents = [],
    removedFiles = []
  ) => {
    setIsSubmitting(true);
    let flag = true;
    try {
      // Use the centralized collection modal submit handler from FormWrapper
      if (onCollectionModalSubmit) {
        // Define a data transformer for slip history
        const salaryTransformer = (collectionData) => {
          // Transform the collection data to match the expected DTO structure
          return {
            SalarySlips: collectionData.map((entry) => ({
              EntryId: entry.EntryId,
              Month: parseInt(entry.Month, 10) || 0,
              Year: parseInt(entry.Year, 10) || 0,
            })),
          };
        };

        // Call the centralized collection submit handler
        await onCollectionModalSubmit(
          formData,
          documents,
          removedFiles,
          editingIndex,
          values,
          setFieldValue,
          salaryTransformer
        );
      }

      setShowModal(false);
      setEditingIndex(null);
      setEditingData(null);
      flag = true;
    } catch (error) {
      console.error("Error saving salary slip entry:", error);
      alert("Failed to save salary slip entry. Please try again.");
      flag = false;
    } finally {
      setIsSubmitting(false);
      return flag;
    }
  };
  const handleModalHide = () => {
    setShowModal(false);
    setEditingIndex(null);
    setEditingData(null);
  };

  const handleDeleteClick = async (index, removeCallback) => {
    confirmDialog({
      message: "Are you sure you want to delete this education entry?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
      accept: () => {
        const entryToDelete = values.SalarySlips[index];
        const EntryId = entryToDelete.EntryId;

        // 1. Identify files to remove using the existingFiles dictionary
        const filesToRemove = [];
        if (values.existingFiles && typeof values.existingFiles === "object") {
          const filesForEntry = values.existingFiles[EntryId];
          if (Array.isArray(filesForEntry)) {
            filesForEntry.forEach((file) => {
              if (typeof file === "string") {
                filesToRemove.push(file);
              } else if (file && (file.serverFilename || file.name)) {
                filesToRemove.push(file.serverFilename || file.name);
              }
            });
          }
        }
        // 2. Update existingFiles by removing the deleted entry's key
        const updatedExistingFiles = { ...values.existingFiles };
        if (updatedExistingFiles[EntryId]) {
          delete updatedExistingFiles[EntryId];
        }
        // 3. Update RemovedFiles array (concatenate new files to remove)
        const currentRemovedFiles = values.RemovedFiles || [];
        const updatedRemovedFiles = [...currentRemovedFiles, ...filesToRemove];

        // Remove from local state (no need to re-index since we use unique IDs)
        const updatedSalarySlips = values.SalarySlips.filter(
          (_, i) => i !== index
        );

        setFieldValue("SalarySlips", updatedSalarySlips);
        setFieldValue("existingFiles", updatedExistingFiles);
        setFieldValue("RemovedFiles", updatedRemovedFiles);
      },
      reject: () => {
        // Optional: Logic for when the user cancels
      },
    });
  };
  const getMonthName = (monthId) => {
    const month = months.find((m) => m.id == monthId);
    return month ? month.title : monthId;
  };

  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
        <FileEarmarkTextFill className="me-2" size={20} style={{ color: "#28a745" }} />
        Salary Slips Upload
      </h6> */}
      <div className="alert alert-info small mb-3" role="alert">
        <strong>Instructions:</strong> Please upload your last 3 salary slips.
        Accepted formats: {formConfig.allowedDocTypes}. Maximum size per file:{" "}
        {formConfig.maxDocSizeInKB} KB.
      </div>
      {/* 
      <p className="text-muted small mb-4">
        Please upload your last 3 salary slips. Accepted formats: PDF, JPG, PNG. Maximum size per file: {formConfig.maxDocSizeInKB} KB.
      </p> */}

      <FieldArray name="SalarySlips">
        {({ push, remove, form }) => (
          <div>
            {!readOnly && (
              <button
                type="button"
                onClick={handleAddClick}
                className="btn btn-dark btn-sm mb-3"
                disabled={(form.values.SalarySlips || []).length >= 3}
              >
                <PlusCircle className="me-1" size={14} />
                Add Salary Slip
              </button>
            )}

            {(form.values.SalarySlips || []).length === 0 ? (
              <div className="text-center py-4 text-muted">
                No salary slips uploaded yet. Click "Add Salary Slip" to get
                started.
              </div>
            ) : (
              (form.values.SalarySlips || []).map((slip, index) => (
                <div
                  key={index}
                  className="border rounded mb-3 p-3"
                  style={{ backgroundColor: "#f8f9fa" }}
                >
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h6 className="mb-1 fw-semibold">
                        {/* Salary Slip {index + 1}
                        {index === 0 && <span className="badge bg-success ms-2 small">Most Recent</span>}
                        {index === (form.values.SalarySlips || []).length - 1 && (form.values.SalarySlips || []).length > 1 && (
                          <span className="badge bg-secondary ms-2 small">Oldest</span>
                        )} */}
                        {getMonthName(slip.Month) ?? "Salary Slip"} {slip.Year}
                      </h6>
                      {/* <p className="mb-0 text-muted small">
                        {getMonthName(slip.Month)} {slip.Year}
                      </p> */}
                    </div>
                    {!readOnly && (
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditClick(index)}
                          className="btn btn-sm btn-outline-secondary"
                          style={{ padding: "0.25rem 0.5rem" }}
                        >
                          <PencilSquare size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(index, remove)}
                          className="btn btn-sm btn-outline-danger"
                          style={{ padding: "0.25rem 0.5rem" }}
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Document Display Section */}
                  {
                    <div className="mt-3">
                      <FileUploadField
                        name={`Documents`}
                        readOnly={true}
                        onFileDownload={onFileDownload}
                        onFileView={onFileView}
                        maxDocCount={formConfig?.maxDocCount || 1}
                        allowedDocTypes={formConfig?.allowedDocTypes || "*"}
                        maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                        entryId={slip.EntryId}
                        existingFilesLabel="Salary Slip"
                      />
                    </div>
                  }
                </div>
              ))
            )}

            {(form.values.SalarySlips || []).length < 3 &&
              (form.values.SalarySlips || []).length > 0 && (
                <div className="alert alert-warning small mt-3" role="alert">
                  <strong>Note:</strong> You have uploaded{" "}
                  {(form.values.SalarySlips || []).length} out of 3 required
                  salary slips. Please upload{" "}
                  {3 - (form.values.SalarySlips || []).length} more.
                </div>
              )}
          </div>
        )}
      </FieldArray>
      {showModal && (
        <AddSalarySlipModal
          isVisible={showModal}
          onHide={handleModalHide}
          onSubmit={handleModalSubmit}
          initialData={editingData}
          existingFiles={values.existingFiles}
          readOnly={readOnly}
          formConfig={formConfig}
          onFileDownload={onFileDownload}
          onFileView={onFileView}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
};

/**
 * Get validation schema for a single salary slip entry
 * @param {Object} formConfig - Form configuration
 * @returns {Object} Yup schema for single salary slip entry
 */
SalarySlipsDetails.getSingleEntrySchema = (formConfig) => {
  const currentYear = new Date().getFullYear();

  return Yup.object({
    Month: Yup.number()
      .required("Month is required")
      .oneOf(
        months.map((m) => parseInt(m.id, 10)),
        "Please select a valid month"
      ),
    Year: Yup.number()
      .required("Year is required")
      .min(1900, "Year must be 1900 or later")
      .max(currentYear, `Year cannot be greater than ${currentYear}`)
      .integer("Year must be a whole number"),
    documents: Yup.array()
      .default([])
      .transform((value) => {
        // Ensure document is always an array
        if (!value || typeof value !== "object") return [];
        if (Array.isArray(value)) return value;
        return [];
      }),
  });
};

/**
 * Dynamic Validation Schema for SalarySlipsDetails
 */
SalarySlipsDetails.getFieldSchema = (formConfig) => {
  const singleEntrySchema = SalarySlipsDetails.getSingleEntrySchema(formConfig);

  const fieldSchema = Yup.object().shape({
    SalarySlips: Yup.array()
      .of(singleEntrySchema)
      .min(3, "All 3 salary slips are required")
      .max(3, "Maximum 3 salary slips allowed"),
  });

  return fieldSchema;
};

/**
 * Get initial values for SalarySlipsDetails component
 * @returns {Object} Initial values for SalarySlipsDetails form
 */
SalarySlipsDetails.getInitialValues = () => {
  return {
    SalarySlips: [],
    Documents: [],
  };
};

export default SalarySlipsDetails;
SalarySlipsDetails.isCollection = true;
SalarySlipsDetails.collectionField = "SalarySlips";
