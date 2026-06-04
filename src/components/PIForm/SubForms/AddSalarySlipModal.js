import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { Formik, Form } from 'formik';
import { months } from '../../../utils/Constant';
import FileUploadField from '../FileUploader';

const AddSalarySlipModal = ({ 
  isVisible, 
  onHide, 
  onSubmit, 
  initialData,
  existingFiles,
  readOnly, 
  formConfig, 
  onFileDownload, 
  onFileView, 
  isSubmitting,
  slipNumber 
}) => {
  const initialFormData = {
    Month: '',
    Year: '',
    documents: []
  };

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const isEditMode = !!initialData;

  // Populate form when initialData changes
  useEffect(() => {
    if (isEditMode && initialData) {
      setFormData({
        EntryId: initialData.EntryId || null,
        Month: initialData.Month || '',
        Year: initialData.Year || '',
        documents: initialData.documents || []
      });
    } else {
      setFormData({
        EntryId: null,
        Month: '',
        Year: '',
        documents: []
      });
    }
    // Reset errors and touched when modal opens/closes
    setErrors({});
    setTouched({});
  }, [initialData, isVisible]);

  const validateField = (name, value) => {
    const currentYear = new Date().getFullYear();
    
    switch (name) {
      case 'Month':
        if (!value) return 'Month is required';
        if (!months.find(m => m.id === value)) return 'Please select a valid month';
        return '';
      case 'Year':
        if (!value) return 'Year is required';
        if (value < 1900) return 'Year must be 1900 or later';
        if (value > currentYear) return `Year cannot be greater than ${currentYear}`;
        if (!Number.isInteger(Number(value))) return 'Year must be a whole number';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    const updatedData = {
      ...formData,
      [name]: value
    };
    
    setFormData(updatedData);
    
    // Validate on change if field was touched
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({
        ...prev,
        [name]: error
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    const monthError = validateField('Month', formData.Month);
    const yearError = validateField('Year', formData.Year);
    
    if (monthError) newErrors.Month = monthError;
    if (yearError) newErrors.Year = yearError;
    
    // Mark all fields as touched
    setTouched({
      Month: true,
      Year: true
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (values) => {
    const isValid = validateForm();
    if (isValid) {
            let documentsArray = [];
      if (values.documents) {
        documentsArray = Array.isArray(values.documents) ? values.documents : [values.documents];
      }
      let removedFiles = [];
      if(values.RemovedFiles && Array.isArray(values.RemovedFiles) && values.RemovedFiles.length > 0){
        removedFiles = values.RemovedFiles;
      }
      const success = await onSubmit(formData, documentsArray,removedFiles);
      if(success){
        setFormData({
          Month: '',
          Year: '',
          documents: []
        });
        setErrors({});
        setTouched({});
      }
    }
  };

  const isFormValid = formData.Month && formData.Year;

  return (
    <Formik
      initialValues={{ 
        documents: [],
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
          size="md"
        >
          <Modal.Header closeButton>
            <Modal.Title>
              {isEditMode ? `Edit Salary Slip` : `Add Salary Slip`}
            </Modal.Title>
          </Modal.Header>
          
          <Modal.Body>
            <Form>
              <div className="container-fluid">
                {/* Month and Year Row */}
                <div className="mb-3">
                  <div className="row align-items-center">
                    <label htmlFor="Month" className="col-12 col-md-2 col-form-label fw-semibold">
                      Month <span className="text-danger">*</span>
                    </label>
                    <div className="col-12 col-md-4">
                      <select
                        id="Month"
                        name="Month"
                        className={`form-select form-select-sm ${errors.Month && touched.Month ? 'is-invalid' : ''}`}
                        value={formData.Month}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                      >
                        <option value="">Select Month</option>
                        {months.map((month) => (
                          <option key={month.id} value={month.id}>
                            {month.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label htmlFor="Year" className="col-12 col-md-2 col-form-label fw-semibold">
                      Year <span className="text-danger">*</span>
                    </label>
                    <div className="col-12 col-md-4">
                      <input
                        type="number"
                        id="Year"
                        name="Year"
                        className={`form-control form-control-sm ${errors.Year && touched.Year ? 'is-invalid' : ''}`}
                        placeholder="YYYY"
                        value={formData.Year}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                        min="1900"
                        max={new Date().getFullYear()}
                      />
                    </div>
                  </div>
                  <div className="row">
                    <div className="d-none d-md-block col-md-2"></div>
                    <div className="col-12 col-md-4">
                      {errors.Month && touched.Month && (
                        <div className="text-danger small mt-1">{errors.Month}</div>
                      )}
                    </div>
                    <div className="d-none d-md-block col-md-2"></div>
                    <div className="col-12 col-md-4">
                      {errors.Year && touched.Year && (
                        <div className="text-danger small mt-1">{errors.Year}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* documents Upload */}
                <div className="row mb-3">
                  <div className="col-12">
                    <FileUploadField
                      name="documents"
                      label={<span>Upload Salary Slip<span className="text-danger">*</span></span>}
                      readOnly={readOnly}
                      onFileDownload={onFileDownload}
                      onFileView={onFileView}
                      maxDocCount={1}
                      allowedDocTypes={formConfig?.allowedDocTypes || '.pdf'}
                      maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                      existingFilesLabel="Salary Slip"
                      entryId={formData.EntryId}
                    />
                  </div>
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

export default AddSalarySlipModal;
