import { Field, FieldArray, ErrorMessage, useFormikContext, FastField } from "formik";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import { useEffect, useState } from "react";
import { Trash, PlusCircle, PencilSquare } from 'react-bootstrap-icons';
import AddEducationalModal from './AddEducationalModal';
import FileUploadField from "../FileUploader";
import { confirmDialog } from "primereact/confirmdialog";

const EducationDetails = ({
  readOnly,
  formConfig,
  mode = 'fill',
  onFileDownload,
  onFileView,
  onUpdateForm,
  onCollectionModalSubmit
}) => {
  const { values, setFieldValue } = useFormikContext();
  const [showModal, setShowModal] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingData, setEditingData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize education array if it doesn't exist
  useEffect(() => {
    if (!values.EducationHistory  || !Array.isArray(values.EducationHistory )) {
      setFieldValue('EducationHistory', []);
      return;
    }
  }, [values.EducationHistory, setFieldValue]);

  const handleAddClick = () => {
    setEditingIndex(null);
    setEditingData(null);
    setShowModal(true);
  };

  const handleEditClick = (index) => {
    setEditingIndex(index);
    setEditingData(values.EducationHistory[index]);
    setShowModal(true);
  };
  const handleModalSubmit = async (formData, documents = [],removedFiles=[]) => {
    setIsSubmitting(true);
    let flag=true;
    try {
      // Use the centralized collection modal submit handler from FormWrapper
      if (onCollectionModalSubmit) {
        // Define a data transformer for education history
        const educationTransformer = (collectionData) => {
          // Transform the collection data to match the expected DTO structure
          return {
            EducationHistory: collectionData.map(entry => ({
              EntryId: entry.EntryId,
              Degree: entry.Degree,
              College: entry.College,
              FieldOfStudy: entry.FieldOfStudy,
              // No conversion needed anymore, just pass the boolean
              IsFullTime: entry.IsFullTime,
              StartDate: entry.StartDate,
              IsPursuing: entry.IsPursuing,
              CompletedDate: entry.CompletedDate,
              DegreeReceived: entry.DegreeReceived,
              YearOfReceipt: entry.YearOfReceipt ? parseInt(entry.YearOfReceipt) : null,
              Percentage: entry.Percentage
            }))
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
          educationTransformer
        );
      }
      
      setShowModal(false);
      setEditingIndex(null);
      setEditingData(null);
      flag= true;
    } catch (error) {
      console.error('Error saving education entry:', error);
      alert('Failed to save education entry. Please try again.');
      flag= false;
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
      message: 'Are you sure you want to delete this education entry?',
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      defaultFocus: 'accept',
      accept: () => {
        const entryToDelete = values.EducationHistory[index];
        const EntryId = entryToDelete.EntryId;

         // 1. Identify files to remove using the existingFiles dictionary
        const filesToRemove = [];
        if (values.existingFiles && typeof values.existingFiles === 'object') {
          const filesForEntry = values.existingFiles[EntryId];
          if (Array.isArray(filesForEntry)) {
            filesForEntry.forEach(file => {
              if (typeof file === 'string') {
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
        const updatedEducation = values.EducationHistory.filter((_, i) => i !== index);

        setFieldValue('EducationHistory', updatedEducation);
        setFieldValue('existingFiles', updatedExistingFiles);
        setFieldValue('RemovedFiles', updatedRemovedFiles);
      },
      reject: () => {
        // Optional: Logic for when the user cancels
      }
    });
  };
  return (
    <div className="compact-form" style={{ width: '100%' }}>
      <FieldArray name="EducationHistory">
        {({ push, remove, form }) => (
          <div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={handleAddClick}
                  className="btn btn-dark btn-sm mb-3"
                >
                  <PlusCircle className="me-1" size={14} />
                  Add Education
                </button>
              )}
            {(form.values.EducationHistory || []).length === 0 ? (
              <div className="text-center pt-2 pb-4 text-muted">
                No education entries yet. Click "Add Education" to get started.
              </div>
            ) : (
              (form.values.EducationHistory || []).map((education, index) => (
                <div key={index} className="border rounded mb-3 p-3" style={{ backgroundColor: '#f8f9fa' }}>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h6 className="mb-1 fw-semibold">{education.Degree || 'Degree Name'}</h6>
                      <p className="mb-0 text-muted small">{education.College || 'College/University'}</p>
                    </div>
                    {!readOnly && (
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditClick(index)}
                          className="btn btn-sm btn-outline-secondary"
                          style={{ padding: '0.25rem 0.5rem' }}
                        >
                          <PencilSquare size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(index, remove)}
                          className="btn btn-sm btn-outline-danger"
                          style={{ padding: '0.25rem 0.5rem' }}
                        >
                          <Trash size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="row g-2 small">
                    <div className="col-md-6">
                      <span className="text-muted">Field of Study:</span> <span className="fw-semibold">{education.FieldOfStudy || 'N/A'}</span>
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted">Full Time/Part Time:</span> <span className="fw-semibold">{/* CHANGED: Render based on boolean IsFullTime */}{education.IsFullTime === true ? 'Full Time' : (education.IsFullTime === false ? 'Part Time' : 'N/A')}</span>
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted">Start Date:</span> <span className="fw-semibold">{education.StartDate ? new Date(education.StartDate).toISOString().split('T')[0]: 'N/A'}</span>
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted">Completed Date:</span> <span className="fw-semibold">{education.IsPursuing ? 'Pursuing' : (education.CompletedDate ? new Date(education.CompletedDate).toISOString().split('T')[0] : 'N/A')}</span>
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted">Degree Received:</span> <span className="fw-semibold">{education.DegreeReceived ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted">Percentage/CGPA/Grade:</span> <span className="fw-semibold">{education.Percentage || 'N/A'}</span>
                    </div>
                    {education.DegreeReceived && (
                      <div className="col-md-6">
                        <span className="text-muted">Year of Receipt:</span> <span className="fw-semibold">{education.YearOfReceipt || 'N/A'}</span>
                      </div>
                    )}
                  </div>

                  {/* Documents Display Section */}
                  {/* {education.documents && education.documents.length > 0 && (
                    <div className="mt-3">
                      <h6 className="fw-semibold small mb-2">Documents</h6>
                      <div className="d-flex flex-wrap gap-2">
                        {education.documents.map((doc, docIndex) => (
                          <div key={docIndex} className="badge bg-light text-dark border">
                            <i className="bi bi-file-earmark-pdf me-1"></i>
                            {doc}
                          </div>
                        ))}
                      </div>
                    </div>
                  )} */}
                  <div className="mt-3">
                    <FileUploadField
                      name={`Documents`}
                      readOnly={true}
                      onFileDownload={onFileDownload}
                      onFileView={onFileView}
                      maxDocCount={formConfig?.maxDocCount || 1}
                      allowedDocTypes={formConfig?.allowedDocTypes || '*'}
                      maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                      entryId={education.EntryId}
                      existingFilesLabel="Degree/Marksheet"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </FieldArray>
      {showModal && (
      <AddEducationalModal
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
      />)}
    </div>
  );
};

/**
 * Get validation schema for a single education entry
 * @param {Object} formConfig - Form configuration
 * @returns {Object} Yup schema for single education entry
 */
EducationDetails.getSingleEntrySchema = (formConfig) => {
  return Yup.object({
    Degree: Yup.string().required("Degree is required"),
    College: Yup.string().required("College/University is required"),
    FieldOfStudy: Yup.string().required("Field of study is required"),
    // CHANGED: Validate IsFullTime (Boolean) instead of FullTime (String)
    IsFullTime: Yup.boolean()
      .required("Full Time/Part Time selection is required")
      .typeError("Full Time/Part Time selection is required"),
    StartDate: Yup.date()
      .typeError("Start date must be a valid date")
      .required("Start date is required")
      .max(new Date(), "Start date cannot be in the future")
      .nullable()
      .transform((value, originalValue) => {
        if (originalValue === "" || originalValue === null || originalValue === undefined) {
          return null;
        }
        return value;
      }),
    CompletedDate: Yup.date()
      .typeError("Completed date must be a valid date")
      .nullable()
      .transform((value, originalValue) => {
        if (originalValue === "" || originalValue === null || originalValue === undefined) {
          return null;
        }
        return value;
      })
      .when("IsPursuing", {
        is: false,
        then: (schema) => schema.required("Completed date is required when not pursuing"),
        otherwise: (schema) => schema.notRequired()
      })
      .test(
        "after-start-date",
        "Completed date must be after start date",
        function (value) {
          const { parent } = this;
          const StartDate = parent.StartDate;
          if (!value || !StartDate) return true;
          return new Date(value) > new Date(StartDate);
        }
      )
      .test(
        "not-future",
        "Completed date cannot be in the future",
        (value) => !value || value <= new Date()
      ),
    IsPursuing: Yup.boolean(),
    DegreeReceived: Yup.boolean(),
    YearOfReceipt: Yup.number()
      .nullable()
      .transform((value, originalValue) => {
        if (originalValue === "" || originalValue === null || originalValue === undefined) {
          return null;
        }
        return value;
      })
      .when("DegreeReceived", {
        is: true,
        then: (schema) => schema.required("Year of receipt is required when Degree is received"),
        otherwise: (schema) => schema.notRequired()
      })
      .test(
        "valid-year",
        "Year of receipt must be between start date and current year",
        function (value) {
          const { parent } = this;
          if (!value || !parent.DegreeReceived) return true;
          const startYear = parent.StartDate ? new Date(parent.StartDate).getFullYear() : null;
          const currentYear = new Date().getFullYear();
          if (startYear && value < startYear) return false;
          if (value > currentYear) return false;
          return true;
        }
      ),
    Percentage: Yup.string()
      .max(20, "Percentage/CGPA/Grade must be at most 20 characters")
      .nullable()
      .transform((value) => value === '' ? null : value),
    documents: Yup.array()
      .default([])
      .transform((value) => {
        // Ensure documents is always an array
        if (!value || typeof value !== 'object') return [];
        if (Array.isArray(value)) return value;
        return [];
      })
  });
};

/**
 * Get validation schema for the entire EducationDetails form
 * @param {Object} formConfig - Form configuration
 * @returns {Object} Yup schema for education array
 */
EducationDetails.getFieldSchema = (formConfig) => {
  const singleEntrySchema = EducationDetails.getSingleEntrySchema(formConfig);

  const fieldSchema = Yup.object().shape({
    EducationHistory: Yup.array()
      .of(singleEntrySchema)
      .min(1, "At least one education entry is required")
      .test(
        "at-most-one-pursuing",
        "Only one education can be marked as currently pursuing",
        (educationArray) => {
          if (!educationArray) return true;
          const count = educationArray.filter(e => e.IsPursuing === true).length;
          return count <= 1;
        }
      ),
  });
  return fieldSchema;
};

/**
 * Get initial values for EducationDetails component
 * @returns {Object} Initial values for EducationDetails form
 */
EducationDetails.getModalInitialValues = () => {
  return {
    Degree: "",
    College: "",
    FieldOfStudy: "",
    // CHANGED: Use IsFullTime (Boolean) instead of FullTime (String)
    IsFullTime: true, // Default to true, or null/false if preferred
    StartDate: "",
    CompletedDate: "",
    IsPursuing: false,
    DegreeReceived: true,
    YearOfReceipt: "",
    Percentage: "",
    documents: []
  };
};

EducationDetails.getInitialValues = () => {
    return {
        EducationHistory: [],
        Documents: []
    }
};

export default EducationDetails;

EducationDetails.isCollection = true;
EducationDetails.collectionField = "EducationHistory";
