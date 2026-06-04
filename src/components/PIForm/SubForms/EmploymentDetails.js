import { Field, FieldArray, ErrorMessage, useFormikContext, FastField } from "formik";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import { useEffect, useState } from "react";
import { Trash, PlusCircle, PencilSquare, TelephoneFill, EnvelopeFill } from 'react-bootstrap-icons';
import AddEmploymentModal from './AddEmploymentModal';
import FileUploadField from '../FileUploader';
import { confirmDialog } from "primereact/confirmdialog";

const EmploymentDetails = ({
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
  
  // Initialize EmploymentHistory array if it doesn't exist
  useEffect(() => {
    if (!values.EmploymentHistory  || !Array.isArray(values.EmploymentHistory )) {
      setFieldValue('EmploymentHistory', []);
      return;
    }
  }, [values.EmploymentHistory, setFieldValue]);

  const handleAddClick = () => {
    setEditingIndex(null);
    setEditingData(null);
    setShowModal(true);
  };

  const handleEditClick = (index) => {
    setEditingIndex(index);
    setEditingData(values.EmploymentHistory[index]);
    setShowModal(true);
  };

  const handleModalSubmit = async (formData, documents = [],removedFiles=[]) => {
    setIsSubmitting(true);
    let flag=true;
    try {
      // Use the centralized collection modal submit handler from FormWrapper
      if (onCollectionModalSubmit) {
        // Define a data transformer for employment history
        const employmentTransformer = (collectionData) => {
          // Transform the collection data to match the expected DTO structure
          return {
            EmploymentHistory: collectionData.map(entry => ({
              EntryId: entry.EntryId,
              Employer: entry.Employer,
              Position: entry.Position,
              StartDate: entry.StartDate,
              EndDate: entry.EndDate,
              IsCurrentEmployer: entry.IsCurrentEmployer,
              Reference1: entry.Reference1 && entry.Reference1.FullName ? {
                FullName: entry.Reference1.FullName,
                Designation: entry.Reference1.Designation,
                Relationship: entry.Reference1.Relationship,
                ContactNumber: entry.Reference1.ContactNumber,
                Email: entry.Reference1.Email
              } : null,
              Reference2: entry.Reference2 && entry.Reference2.FullName ? {
                FullName: entry.Reference2.FullName,
                Designation: entry.Reference2.Designation,
                Relationship: entry.Reference2.Relationship,
                ContactNumber: entry.Reference2.ContactNumber,
                Email: entry.Reference2.Email
              } : null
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
          employmentTransformer
        );
      }
      
      setShowModal(false);
      setEditingIndex(null);
      setEditingData(null);
      flag=true;
    } catch (error) {
      console.error('Error saving employment entry:', error);
      alert('Failed to save employment entry. Please try again.');
      flag=false;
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
              const entryToDelete = values.EmploymentHistory[index];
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
              const updatedEmployment = values.EmploymentHistory.filter((_, i) => i !== index);

              setFieldValue('EmploymentHistory', updatedEmployment);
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
    <FieldArray name="EmploymentHistory">
      {({ push, remove, form }) => (
        <div>
          {!readOnly && (
            <button
              type="button"
              onClick={handleAddClick}
              className="btn btn-dark btn-sm mb-3"
            >
              <PlusCircle className="me-1" size={14} />
              Add Employment
            </button>
          )}
          
          {(form.values.EmploymentHistory || []).length === 0 ? (
            <div className="text-center py-4 text-muted">
              No employment entries yet. Click "Add Employment" to get started.
            </div>
          ) : (
            (form.values.EmploymentHistory || []).map((employment, index) => (
            <div key={index} className="border rounded mb-3 p-3" style={{ backgroundColor: '#f8f9fa' }}>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h6 className="mb-1 fw-semibold">{employment.Employer || 'Employer Name'}</h6>
                  <p className="mb-0 text-muted small">{employment.Position || 'Position'}</p>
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
                  <span className="text-muted">Start Date:</span> <span className="fw-semibold">{employment.StartDate ? new Date(employment.StartDate).toISOString().split('T')[0]: 'N/A'}</span>
                </div>
                <div className="col-md-6">
                  <span className="text-muted">End Date:</span> <span className="fw-semibold">{employment.IsCurrentEmployer ? 'Present' : (employment.EndDate ? new Date(employment.EndDate).toISOString().split('T')[0] : 'N/A')}</span>
                </div>
              </div>

              {/* References Section */}
              {(employment.Reference1?.FullName || employment.Reference2?.FullName) && (
                <div className="mt-3">
                  <h6 className="fw-semibold small mb-2">References</h6>
                  <div className="row g-2 small">
                    {employment.Reference1?.FullName && (
                      <div className={employment.Reference2?.FullName ? "col-md-6" : "col-md-12"}>
                        <div className="border rounded p-2">
                          <div className="row g-2 mb-1">
                            <div className="col-6">
                              <div className="fw-semibold">{employment.Reference1.FullName}</div>
                            </div>
                            {employment.Reference1.Designation && (
                              <div className="col-6">
                                <div className="text-muted">{employment.Reference1.Designation}</div>
                              </div>
                            )}
                          </div>
                          {employment.Reference1.Relationship && (
                            <div className="text-muted small mb-1">({employment.Reference1.Relationship})</div>
                          )}
                          <div className="row g-2 small">
                            {employment.Reference1.ContactNumber && (
                              <div className="col-6 d-flex align-items-center gap-1">
                                <TelephoneFill size={12} className="text-primary" />
                                <span>{employment.Reference1.ContactNumber}</span>
                              </div>
                            )}
                            {employment.Reference1.Email && (
                              <div className="col-6 d-flex align-items-center gap-1">
                                <EnvelopeFill size={12} className="text-primary" />
                                <span>{employment.Reference1.Email}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    {employment.Reference2?.FullName && (
                      <div className={employment.Reference1?.FullName ? "col-md-6" : "col-md-12"}>
                        <div className="border rounded p-2">
                          <div className="row g-2 mb-1">
                            <div className="col-6">
                              <div className="fw-semibold">{employment.Reference2.FullName}</div>
                            </div>
                            {employment.Reference2.Designation && (
                              <div className="col-6">
                                <div className="text-muted">{employment.Reference2.Designation}</div>
                              </div>
                            )}
                          </div>
                          {employment.Reference2.Relationship && (
                            <div className="text-muted small mb-1">({employment.Reference2.Relationship})</div>
                          )}
                          <div className="row g-2 small">
                            {employment.Reference2.ContactNumber && (
                              <div className="col-6 d-flex align-items-center gap-1">
                                <TelephoneFill size={12} className="text-primary" />
                                <span>{employment.Reference2.ContactNumber}</span>
                              </div>
                            )}
                            {employment.Reference2.Email && (
                              <div className="col-6 d-flex align-items-center gap-1">
                                <EnvelopeFill size={12} className="text-primary" />
                                <span>{employment.Reference2.Email}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Documents Display Section */}
              {
                <div className="mt-3">
                  <FileUploadField
                    name={`Documents`}
                    readOnly={true}
                    onFileDownload={onFileDownload}
                    onFileView={onFileView}
                    maxDocCount={formConfig?.maxDocCount || 1}
                    allowedDocTypes={formConfig?.allowedDocTypes || '*'}
                    maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                    entryId={employment.EntryId}
                    existingFilesLabel="Relieving/Experience Letter"
                  />
                </div>
              }
            </div>
            ))
          )}
        </div>
      )}
    </FieldArray>
    {showModal && (
    <AddEmploymentModal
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
 * Get validation schema for a single employment entry
 * @param {Object} formConfig - Form configuration
 * @returns {Object} Yup schema for single employment entry
 */
 EmploymentDetails.getSingleEntrySchema = (formConfig) => {
  // Reference schema for optional reference fields
  const referenceSchema = Yup.object({
    FullName: Yup.string()
      .max(100, "Full name must be at most 100 characters")
      .nullable()
      .transform((value) => value === '' ? null : value),
    Designation: Yup.string()
      .max(100, "Designation must be at most 100 characters")
      .nullable()
      .transform((value) => value === '' ? null : value),
    ContactNumber: Yup.string()
      .matches(/^\d{10}$/, "Contact number must be exactly 10 digits")
      .nullable()
      .transform((value) => value === '' ? null : value),
    Email: Yup.string()
      .email("Must be a valid Email address")
      .max(100, "Email must be at most 100 characters")
      .nullable()
      .transform((value) => value === '' ? null : value),
    Relationship: Yup.string()
      .nullable()
      .transform((value) => value === '' ? null : value)
  }).nullable().default(null);

  return Yup.object({
    Employer: Yup.string().required("Employer is required"),
    Position: Yup.string().required("Position is required"),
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
    EndDate: Yup.date()
      .typeError("End date must be a valid date")
      .nullable()
      .transform((value, originalValue) => {
        if (originalValue === "" || originalValue === null || originalValue === undefined) {
          return null;
        }
        return value;
      })
      .when("IsCurrentEmployer", {
        is: false,
        then: (schema) => schema.required("End date is required when not currently employed"),
        otherwise: (schema) => schema.notRequired()
      })
      .test(
        "after-start-date",
        "End date must be after start date",
        function(value) {
          const { parent } = this;
          const StartDate = parent.StartDate;
          if (!value || !StartDate) return true;
          return new Date(value) > new Date(StartDate);
        }
      )
      .test(
        "not-future",
        "End date cannot be in the future",
        (value) => !value || value <= new Date()
      ),
    IsCurrentEmployer: Yup.boolean(),
    documents: Yup.array()
      .default([])
      .transform((value) => {
        // Ensure documents is always an array
        if (!value || typeof value !== 'object') return [];
        if (Array.isArray(value)) return value;
        return [];
      }),
    Reference1: referenceSchema,
    Reference2: referenceSchema
  });
};

/**
 * Get validation schema for the entire EmploymentDetails form
 * @param {Object} formConfig - Form configuration
 * @returns {Object} Yup schema for employment array
 */
EmploymentDetails.getFieldSchema = (formConfig) => {
  const singleEntrySchema = EmploymentDetails.getSingleEntrySchema(formConfig);
  
  const fieldSchema = Yup.object().shape({
    EmploymentHistory: Yup.array()
      .of(singleEntrySchema)
      .min(1, "At least one employment entry is required")
      .test(
        "at-most-one-current",
        "Only one Employer can be marked as currently employed",
        (employmentArray) => {
          if (!employmentArray) return true;
          const count = employmentArray.filter(e => e.IsCurrentEmployer === true).length;
          return count <= 1;
        }
      ),
  });
  return fieldSchema;
};
/**
 * Get initial values for EmploymentDetails component
 * @returns {Object} Initial values for EmploymentDetails form
 */
EmploymentDetails.getModalInitialValues = () => {
  return {
      EntryId: null,
      Employer: "",
      Position: "",
      StartDate: "",
      EndDate: "",
      IsCurrentEmployer: false,
      documents: [],
      Reference1: {
        FullName: '',
        Designation: '',
        ContactNumber: '',
        Email: '',
        Relationship: ''
      },
      Reference2: {
        FullName: '',
        Designation: '',
        ContactNumber: '',
        Email: '',
        Relationship: ''
      }
    }
};


EmploymentDetails.getInitialValues = () => {
    return {
        EmploymentHistory: [],
        Documents: []
    }
};
export default EmploymentDetails;

EmploymentDetails.isCollection = true;
EmploymentDetails.collectionField = "EmploymentHistory";