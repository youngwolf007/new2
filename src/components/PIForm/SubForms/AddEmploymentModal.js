import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { PlusCircle, Trash } from 'react-bootstrap-icons';
import { Formik, Form } from 'formik';
import EmploymentDetails from './EmploymentDetails';
import FileUploadField from '../FileUploader';

const AddEmploymentModal = ({ isVisible, onHide, onSubmit, initialData, existingFiles,readOnly, formConfig, onFileDownload, onFileView, isSubmitting }) => {
  const initialFormData = EmploymentDetails.getModalInitialValues();

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [references, setReferences] = useState([]);
  const isEditMode = !!initialData;

  // Get validation schema for single employment entry
  const singleEmploymentSchema = EmploymentDetails.getSingleEntrySchema(formConfig);

  // Populate form when initialData changes
  useEffect(() => {
    if (isEditMode && initialData) {
      setFormData({
        EntryId: initialData.EntryId || null,
        Employer: initialData.Employer || '',
        Position: initialData.Position || '',
        StartDate: initialData.StartDate || '',
        EndDate: initialData.EndDate || null,
        IsCurrentEmployer: initialData.IsCurrentEmployer || false,
        documents: initialData.documents || []
      });
      
      // Load existing references
      const existingRefs = [];
      if (initialData.Reference1?.FullName) {
        existingRefs.push(initialData.Reference1);
      }
      if (initialData.Reference2?.FullName) {
        existingRefs.push(initialData.Reference2);
      }
      setReferences(existingRefs);
    } else {
      setFormData({
        EntryId: null,
        Employer: '',
        Position: '',
        StartDate: '',
        EndDate: null,
        IsCurrentEmployer: false,
        documents: null
      });
      setReferences([]);
    }
    // Reset errors and touched when modal opens/closes
    setErrors({});
    setTouched({});
  }, [initialData, isVisible]);

  const validateField = async (name, value) => {
    try {
      await singleEmploymentSchema.validateAt(name, formData);
      return '';
    } catch (err) {
      return err.message;
    }
  };

  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    const updatedData = {
      ...formData,
      [name]: newValue
    };
    
    setFormData(updatedData);
    
    // Validate on change if field was touched
    if (touched[name]) {
      try {
        await singleEmploymentSchema.validateAt(name, updatedData);
        setErrors(prev => ({
          ...prev,
          [name]: ''
        }));
      } catch (err) {
        setErrors(prev => ({
          ...prev,
          [name]: err.message
        }));
      }
    }
  };

  const handleReferenceChange = (index, field, value) => {
    const updatedReferences = [...references];
    updatedReferences[index] = {
      ...updatedReferences[index],
      [field]: value
    };
    setReferences(updatedReferences);
  };

  const addReference = () => {
    if (references.length < 2) {
      setReferences([...references, {
        FullName: '',
        Designation: '',
        ContactNumber: '',
        Email: '',
        Relationship: ''
      }]);
    }
  };

  const removeReference = (index) => {
    const updatedReferences = references.filter((_, i) => i !== index);
    setReferences(updatedReferences);
  };

  const handleBlur = async (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    try {
      await singleEmploymentSchema.validateAt(name, formData);
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    } catch (err) {
      setErrors(prev => ({
        ...prev,
        [name]: err.message
      }));
    }
  };

  const handleCurrentChange = (e) => {
    const isChecked = e.target.checked;
    setFormData(prev => ({
      ...prev,
      IsCurrentEmployer: isChecked,
      EndDate: isChecked ? null : prev.EndDate
    }));
    
    // Clear end date error if currently employed
    if (isChecked) {
      setErrors(prev => ({
        ...prev,
        EndDate: ''
      }));
    }
  };

  const validateForm = async () => {
    try {
      await singleEmploymentSchema.validate(formData, { abortEarly: false });
      
      // Mark all fields as touched
      setTouched({
        Employer: true,
        Position: true,
        StartDate: true,
        EndDate: true
      });
      
      setErrors({});
      return true;
    } catch (err) {
      const newErrors = {};
      
      if (err.inner) {
        err.inner.forEach((error) => {
          newErrors[error.path] = error.message;
        });
      }
      
      // Mark all fields as touched
      setTouched({
        Employer: true,
        Position: true,
        StartDate: true,
        EndDate: true
      });
      
      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = async (values) => {
    const isValid = await validateForm();
    if (isValid) {
            // Prepare documents array for submission
      let documentsArray = [];
      if (values.documents) {
        documentsArray = Array.isArray(values.documents) ? values.documents : [values.documents];
      }
      let removedFiles = [];
      if(values.RemovedFiles && Array.isArray(values.RemovedFiles) && values.RemovedFiles.length > 0){
        removedFiles = values.RemovedFiles;
      }
      const submitData = {
        ...formData,
        //documents: values.documents,
        Reference1: references[0] || { FullName: '', Designation: '', ContactNumber: '', Email: '', Relationship: '' },
        Reference2: references[1] || { FullName: '', Designation: '', ContactNumber: '', Email: '', Relationship: '' }
      };
      
      console.log("Submitting Data:", submitData);
      // Pass form data with documents to parent
      const success = await onSubmit(submitData, documentsArray,removedFiles);
      if(success){
        setFormData({
          Employer: '',
          Position: '',
          StartDate: '',
          EndDate: null,
          IsCurrentEmployer: false,
          documents: null
        });
        setReferences([]);
        setErrors({});
        setTouched({});
      }
      else{
        
      }
    }
  };


  const isFormValid = formData.Employer && formData.Position && formData.StartDate && 
                      (formData.IsCurrentEmployer || formData.EndDate);

    // --- DEBUG START ---
  console.log('=== AddEmploymentModal Props ===');
  console.log('1. isVisible:', isVisible);
  console.log('2. initialData:', initialData);
  console.log('3. initialData?.EntryId:', initialData?.EntryId);
  console.log('4. existingFiles (from parent):', existingFiles);
  // --- DEBUG END ---

  return (
    <Formik
      initialValues={{ 
        documents: null,
        existingFiles: existingFiles || {},
        RemovedFiles: []
      }}
      enableReinitialize
      onSubmit={handleSubmit}
    >
      {({ values, submitForm }) => (
        <Modal 
            show={isVisible} 
            onHide={onHide}
            centered
            size="lg"
          >
            <Modal.Header closeButton>
              <Modal.Title>{isEditMode ? "Edit Employment Details" : "Add Employment"}</Modal.Title>
            </Modal.Header>
            
            <Modal.Body>
              <Form>
          <div className="container-fluid">
            {/* First Row: Employer and Position */}
            <div className="mb-3">
              <div className="row align-items-center">
                <label htmlFor="Employer" className="col-12 col-md-2 col-form-label fw-semibold">
                  Employer <span className="text-danger">*</span>
                </label>
                <div className="col-12 col-md-4">
                  <input
                    type="text"
                    id="Employer"
                    name="Employer"
                    className={`form-control form-control-sm ${errors.Employer && touched.Employer ? 'is-invalid' : ''}`}
                    placeholder="Enter Employer name"
                    value={formData.Employer}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={readOnly}
                    maxLength={50}
                  />
                </div>
                <label htmlFor="Position" className="col-12 col-md-2 col-form-label fw-semibold">
                  Position <span className="text-danger">*</span>
                </label>
                <div className="col-12 col-md-4">
                  <input
                    type="text"
                    id="Position"
                    name="Position"
                    className={`form-control form-control-sm ${errors.Position && touched.Position ? 'is-invalid' : ''}`}
                    placeholder="Enter position title"
                    value={formData.Position}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={readOnly}
                    maxLength={50}
                  />
                </div>
              </div>
              <div className="row">
                <div className="d-none d-md-block col-md-2"></div>
                <div className="col-12 col-md-4">
                  {errors.Employer && touched.Employer && (
                    <div className="text-danger small mt-1">{errors.Employer}</div>
                  )}
                </div>
                <div className="d-none d-md-block col-md-2"></div>
                <div className="col-12 col-md-4">
                  {errors.Position && touched.Position && (
                    <div className="text-danger small mt-1">{errors.Position}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Second Row: Start Date and Currently Working */}
            <div className="mb-3">
              <div className="row align-items-center">
                <label htmlFor="StartDate" className="col-12 col-md-2 col-form-label fw-semibold">
                  Start Date <span className="text-danger">*</span>
                </label>
                <div className="col-12 col-md-4">
                  <input
                    type="date"
                    id="StartDate"
                    name="StartDate"
                    className={`form-control form-control-sm ${errors.StartDate && touched.StartDate ? 'is-invalid' : ''}`}
                    value={formData.StartDate ? new Date(formData.StartDate).toISOString().split('T')[0] : ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    max={new Date().toISOString().split('T')[0]}
                    disabled={readOnly}
                  />
                </div>
                <label htmlFor="IsCurrentEmployer" className="col-12 col-md-2 col-form-label fw-semibold">
                  Currently Working
                </label>
                <div className="col-12 col-md-4">
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="IsCurrentEmployer"
                      name="IsCurrentEmployer"
                      className="form-check-input"
                      checked={formData.IsCurrentEmployer}
                      onChange={handleCurrentChange}
                      disabled={readOnly}
                      style={{
                        minWidth: "20px",
                        minHeight: "20px",
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="row">
                <div className="d-none d-md-block col-md-2"></div>
                <div className="col-12 col-md-4">
                  {errors.StartDate && touched.StartDate && (
                    <div className="text-danger small mt-1">{errors.StartDate}</div>
                  )}
                </div>
              </div>
            </div>

            {/* Third Row: End Date (conditional) */}
            {!formData.IsCurrentEmployer && (
              <div className="mb-3">
                <div className="row align-items-center">
                  <label htmlFor="EndDate" className="col-12 col-md-2 col-form-label fw-semibold">
                    End Date <span className="text-danger">*</span>
                  </label>
                  <div className="col-12 col-md-4">
                    <input
                      type="date"
                      id="EndDate"
                      name="EndDate"
                      className={`form-control form-control-sm ${errors.EndDate && touched.EndDate ? 'is-invalid' : ''}`}
                      value={formData.EndDate ? new Date(formData.EndDate).toISOString().split('T')[0] : ""}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      max={new Date().toISOString().split('T')[0]}
                      disabled={readOnly}
                    />
                  </div>
                </div>
                <div className="row">
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    {errors.EndDate && touched.EndDate && (
                      <div className="text-danger small mt-1">{errors.EndDate}</div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Document Upload */}
            <div className="row mb-3">
              <div className="col-12">
                <FileUploadField
                  name="documents"
                  label="Upload Relieving/Experience Letter"
                  readOnly={readOnly}
                  onFileDownload={onFileDownload}
                  onFileView={onFileView}
                  maxDocCount={formConfig?.maxDocCount || 1}
                  allowedDocTypes={formConfig?.allowedDocTypes || '.pdf'}
                  maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                  existingFilesLabel="Relieving/Experience Letter"
                  entryId={formData.EntryId}
                />
              </div>
            </div>

            {/* References Section */}
            <div className="mt-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="fw-semibold mb-0">Employment References (Optional)</h6>
                {!readOnly && references.length < 2 && (
                  <button
                    type="button"
                    onClick={addReference}
                    className="btn btn-dark btn-sm"
                  >
                    <PlusCircle className="me-1" size={14} />
                    Add Reference
                  </button>
                )}
              </div>

              {references.length === 0 ? (
                <div className="text-center py-3 text-muted small border rounded" style={{ backgroundColor: '#f8f9fa' }}>
                  No references added. Click "Add Reference" to add up to 2 references.
                </div>
              ) : (
                references.map((reference, index) => (
                  <div key={index} className="border rounded p-3 mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '0.9rem' }}>Reference {index + 1}</h6>
                      {!readOnly && (
                        <button
                          type="button"
                          onClick={() => removeReference(index)}
                          className="btn btn-sm btn-outline-danger"
                          style={{ padding: '0.25rem 0.5rem' }}
                        >
                          <Trash size={14} />
                        </button>
                      )}
                    </div>

                    {/* Full Name and Designation */}
                    <div className="row mb-3 align-items-center">
                      <label className="col-12 col-md-2 col-form-label fw-semibold">
                        Full Name
                      </label>
                      <div className="col-12 col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g., Anita Sharma"
                          value={reference.FullName || ''}
                          onChange={(e) => handleReferenceChange(index, 'FullName', e.target.value)}
                          disabled={readOnly}
                          maxLength={100}
                        />
                      </div>
                      <label className="col-12 col-md-2 col-form-label fw-semibold">
                        Designation
                      </label>
                      <div className="col-12 col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="e.g., Team Lead"
                          value={reference.Designation || ''}
                          onChange={(e) => handleReferenceChange(index, 'Designation', e.target.value)}
                          disabled={readOnly}
                          maxLength={100}
                        />
                      </div>
                    </div>

                    {/* Contact Number and Email */}
                    <div className="row mb-3 align-items-center">
                      <label className="col-12 col-md-2 col-form-label fw-semibold">
                        Contact Number
                      </label>
                      <div className="col-12 col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="10 digit number"
                          value={reference.ContactNumber || ''}
                          onChange={(e) => handleReferenceChange(index, 'ContactNumber', e.target.value)}
                          disabled={readOnly}
                          maxLength={10}
                        />
                      </div>
                      <label className="col-12 col-md-2 col-form-label fw-semibold">
                        Email
                      </label>
                      <div className="col-12 col-md-4">
                        <input
                          type="email"
                          className="form-control form-control-sm"
                          placeholder="Optional"
                          value={reference.Email || ''}
                          onChange={(e) => handleReferenceChange(index, 'Email', e.target.value)}
                          disabled={readOnly}
                          maxLength={100}
                        />
                      </div>
                    </div>

                    {/* Relationship */}
                    <div className="row mb-3 align-items-center">
                      <label className="col-12 col-md-2 col-form-label fw-semibold">
                        Relationship
                      </label>
                      <div className="col-12 col-md-4">
                        <select
                          className="form-select form-select-sm"
                          value={reference.Relationship || ''}
                          onChange={(e) => handleReferenceChange(index, 'Relationship', e.target.value)}
                          disabled={readOnly}
                        >
                          <option value="">Select relationship</option>
                          <option value="Manager">Manager</option>
                          <option value="Colleague">Colleague</option>
                          <option value="HR">HR</option>
                          <option value="Supervisor">Supervisor</option>
                          <option value="Team Lead">Team Lead</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
              </Form>
          </Modal.Body>

          <Modal.Footer style={{ borderTop: 'none' }}>
            <Button variant="light" size="sm" onClick={onHide} style={{ border: '1px solid #dee2e6' }}>
              Cancel
            </Button>
            <Button 
              variant="dark" 
              size="sm" 
              onClick={() => submitForm()}
              disabled={!isFormValid || readOnly || isSubmitting}
            >
              {isSubmitting ? 'Saving...' : (isEditMode ? "Save Changes" : "Add")}
            </Button>
          </Modal.Footer>
        </Modal>
      )}
    </Formik>
  );
};

export default AddEmploymentModal;
