import React, { useState, useEffect } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { Formik, Form } from 'formik';
import EducationalDetails from './EducationDetails';
import FileUploadField from '../FileUploader';

const AddEducationalModal = ({ isVisible, onHide, onSubmit, initialData, existingFiles, readOnly, formConfig, onFileDownload, onFileView, isSubmitting }) => {
  const initialFormData = EducationalDetails.getModalInitialValues();

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const isEditMode = !!initialData;

  // Get validation schema for single education entry
  const singleEducationSchema = EducationalDetails.getSingleEntrySchema(formConfig);

  // Populate form when initialData changes
  useEffect(() => {
    if (isEditMode && initialData) {
      setFormData({
        EntryId: initialData.EntryId || null,
        Degree: initialData.Degree || '',
        College: initialData.College || '',
        FieldOfStudy: initialData.FieldOfStudy || '',
        // CHANGED: Map IsFullTime. If it comes as string "Full Time", convert to boolean.
        IsFullTime: typeof initialData.IsFullTime === 'boolean' ? initialData.IsFullTime : (initialData.FullTime === 'Full Time' ? true : false),
        StartDate: initialData.StartDate || '',
        CompletedDate: initialData.CompletedDate || '',
        IsPursuing: initialData.IsPursuing || false,
        DegreeReceived: initialData.DegreeReceived !== undefined ? initialData.DegreeReceived : true,
        YearOfReceipt: initialData.YearOfReceipt || '',
        Percentage: initialData.Percentage || '',
        documents: initialData.documents || []
      });
    } else {
      setFormData({
        EntryId: null,
        Degree: '',
        College: '',
        FieldOfStudy: '',
        // CHANGED: Default IsFullTime
        IsFullTime: true,
        StartDate: '',
        CompletedDate: '',
        IsPursuing: false,
        DegreeReceived: true,
        YearOfReceipt: '',
        Percentage: '',
        documents: null
      });
    }
    // Reset errors and touched when modal opens/closes
    setErrors({});
    setTouched({});
  }, [initialData, isVisible]);

  const validateField = async (name, value) => {
    try {
      await singleEducationSchema.validateAt(name, formData);
      return '';
    } catch (err) {
      return err.message;
    }
  };

  const handleChange = async (e) => {
    const { name, value, type, checked } = e.target;
    // Handle the Select dropdown for IsFullTime specifically
    let newValue = type === 'checkbox' ? checked : value;
    if (name === 'IsFullTime') {
      newValue = value === 'Full Time';
    }

    const updatedData = {
      ...formData,
      [name]: newValue
    };

    setFormData(updatedData);

    // Validate on change if field was touched
    if (touched[name]) {
      try {
        await singleEducationSchema.validateAt(name, updatedData);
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

  const handleBlur = async (e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));

    try {
      await singleEducationSchema.validateAt(name, formData);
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

  const handlePursuingChange = (e) => {
    const isChecked = e.target.checked;
    setFormData(prev => ({
      ...prev,
      IsPursuing: isChecked,
      CompletedDate: isChecked ? '' : prev.CompletedDate,
      DegreeReceived: isChecked ? false : prev.DegreeReceived,
      YearOfReceipt: isChecked ? '' : prev.YearOfReceipt
    }));

    // Clear related errors if pursuing
    if (isChecked) {
      setErrors(prev => ({
        ...prev,
        CompletedDate: '',
        YearOfReceipt: ''
      }));
    }
  };

  const handleDegreeReceivedChange = (e) => {
    const isChecked = e.target.checked;
    setFormData(prev => ({
      ...prev,
      DegreeReceived: isChecked,
      YearOfReceipt: isChecked ? prev.YearOfReceipt : ''
    }));

    // Clear year of receipt error if Degree not received
    if (!isChecked) {
      setErrors(prev => ({
        ...prev,
        YearOfReceipt: ''
      }));
    }
  };

  const validateForm = async () => {
    try {
      await singleEducationSchema.validate(formData, { abortEarly: false });

      // Mark all fields as touched
      setTouched({
        Degree: true,
        College: true,
        FieldOfStudy: true,
        IsFullTime: true, // CHANGED
        StartDate: true,
        CompletedDate: true,
        YearOfReceipt: true,
        Percentage: true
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
        Degree: true,
        College: true,
        FieldOfStudy: true,
        IsFullTime: true, // CHANGED
        StartDate: true,
        CompletedDate: true,
        YearOfReceipt: true,
        Percentage: true
      });

      setErrors(newErrors);
      return false;
    }
  };

  const handleSubmit = async (values) => {
    const isValid = await validateForm();
    if (isValid) {
      const submitData = {
        ...formData,
        documents: values.documents
      };

      // Prepare documents array for submission
      let documentsArray = [];
      if (values.documents) {
        documentsArray = Array.isArray(values.documents) ? values.documents : [values.documents];
      }
      let removedFiles = [];
      if(values.RemovedFiles && Array.isArray(values.RemovedFiles) && values.RemovedFiles.length > 0){
        removedFiles = values.RemovedFiles;
      }
      // Pass form data with documents to parent
      const success = await onSubmit(submitData, documentsArray,removedFiles);
      if(success){
        setFormData({
          Degree: '',
          College: '',
          FieldOfStudy: '',
          IsFullTime: true, // CHANGED
          StartDate: '',
          CompletedDate: '',
          IsPursuing: false,
          DegreeReceived: true,
          YearOfReceipt: '',
          Percentage: '',
          documents: null
        });
        setErrors({});
        setTouched({});
      }
    }
  };


  const isFormValid = formData.Degree && formData.College && formData.FieldOfStudy &&
    formData.IsFullTime !== undefined && formData.IsFullTime !== "" &&
    formData.StartDate &&
    (formData.IsPursuing || formData.CompletedDate);

  // Generate year options (last 50 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 50 }, (_, i) => currentYear - i);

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
            <Modal.Title>{isEditMode ? "Edit Education Details" : "Add Education"}</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form>
              <div className="container-fluid">
                {/* Row 1: Degree and University */}
                <div className="mb-3">
                  <div className="row align-items-center">
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="Degree" className="form-label">
                        Degree <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="Degree"
                        name="Degree"
                        className={`form-control form-control-sm ${errors.Degree && touched.Degree ? 'is-invalid' : ''}`}
                        placeholder="e.g., BBA"
                        value={formData.Degree}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                        maxLength={100}
                      />
                      {errors.Degree && touched.Degree && (
                        <div className="text-danger small mt-1">{errors.Degree}</div>
                      )}
                    </div>
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="College" className="form-label">
                        University <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="College"
                        name="College"
                        className={`form-control form-control-sm ${errors.College && touched.College ? 'is-invalid' : ''}`}
                        placeholder="e.g., MDU University"
                        value={formData.College}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                        maxLength={100}
                      />
                      {errors.College && touched.College && (
                        <div className="text-danger small mt-1">{errors.College}</div>
                      )}
                    </div>




                    {/* Row 2: Field of Study and Full Time/Part Time */}
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="FieldOfStudy" className="form-label">
                        Field of Study <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        id="FieldOfStudy"
                        name="FieldOfStudy"
                        className={`form-control form-control-sm ${errors.FieldOfStudy && touched.FieldOfStudy ? 'is-invalid' : ''}`}
                        placeholder="e.g., Computer Engineering"
                        value={formData.FieldOfStudy}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                        maxLength={100}
                      />
                      {errors.FieldOfStudy && touched.FieldOfStudy && (
                        <div className="text-danger small mt-1">{errors.FieldOfStudy}</div>
                      )}
                    </div>
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="IsFullTime" className="form-label">
                        Full/Part Time <span className="text-danger">*</span>
                      </label>
                      <select
                        id="IsFullTime"
                        name="IsFullTime"
                        className={`form-select form-select-sm ${errors.IsFullTime && touched.IsFullTime ? 'is-invalid' : ''}`}
                        value={formData.IsFullTime === true ? 'Full Time' : (formData.IsFullTime === false ? 'Part Time' : '')}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={readOnly}
                      >
                        <option value="">Select</option>
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                      </select>
                      {errors.IsFullTime && touched.IsFullTime && ( // CHANGED ERROR CHECK
                        <div className="text-danger small mt-1">{errors.IsFullTime}</div>
                      )}
                    </div>


                    {/* Row 3: Start Date and Currently Pursuing */}
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="StartDate" className="form-label">
                        Start Date <span className="text-danger">*</span>
                      </label>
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
                      {errors.StartDate && touched.StartDate && (
                        <div className="text-danger small mt-1">{errors.StartDate}</div>
                      )}
                    </div>
                    <div className="col-12 col-md-6 pb-3">
                      <label htmlFor="IsPursuing" className="form-label">
                        Currently Pursuing
                      </label>
                      <div className="form-check">
                        <input
                          type="checkbox"
                          id="IsPursuing"
                          name="IsPursuing"
                          className="form-check-input"
                          checked={formData.IsPursuing}
                          onChange={handlePursuingChange}
                          disabled={readOnly}
                          style={{
                            minWidth: "20px",
                            minHeight: "20px",
                          }}
                        />
                      </div>
                    </div>


                    {/* Row 4: Completed Date and Degree Received (conditional) */}
                    {!formData.IsPursuing && (
                      <>
                        <div className="col-12 col-md-6 pb-3">
                          <label htmlFor="CompletedDate" className="form-label">
                            Completed Date <span className="text-danger">*</span>
                          </label>
                          <input
                            type="date"
                            id="CompletedDate"
                            name="CompletedDate"
                            className={`form-control form-control-sm ${errors.CompletedDate && touched.CompletedDate ? 'is-invalid' : ''}`}
                            value={formData.CompletedDate ? new Date(formData.CompletedDate).toISOString().split('T')[0] : ""}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            max={new Date().toISOString().split('T')[0]}
                            disabled={readOnly}
                          />
                          {errors.CompletedDate && touched.CompletedDate && (
                            <div className="text-danger small mt-1">{errors.CompletedDate}</div>
                          )}
                        </div>
                        <div className="col-12 col-md-6 pb-3">
                          <label htmlFor="DegreeReceived" className="form-label">
                            Degree Received
                          </label>
                          <div className="form-check">
                            <input
                              type="checkbox"
                              id="DegreeReceived"
                              name="DegreeReceived"
                              className="form-check-input"
                              checked={formData.DegreeReceived}
                              onChange={handleDegreeReceivedChange}
                              disabled={readOnly}
                              style={{
                                minWidth: "20px",
                                minHeight: "20px",
                              }}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Row 5: Percentage/CGPA and Year of Receipt (conditional) */}
                    {formData.DegreeReceived && !formData.IsPursuing ? (
                      <>
                        <div className="col-12 col-md-6 pb-3">
                          <label htmlFor="Percentage" className="form-label">
                            Percentage/CGPA
                          </label>
                          <input
                            type="text"
                            id="Percentage"
                            name="Percentage"
                            className={`form-control form-control-sm ${errors.Percentage && touched.Percentage ? 'is-invalid' : ''}`}
                            placeholder="e.g., 85% or 8.5 CGPA"
                            value={formData.Percentage}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={readOnly}
                            maxLength={20}
                          />
                          {errors.Percentage && touched.Percentage && (
                            <div className="text-danger small mt-1">{errors.Percentage}</div>
                          )}
                        </div>
                        <div className="col-12 col-md-6 pb-3">
                          <label htmlFor="YearOfReceipt" className="form-label">
                            Year of Receipt <span className="text-danger">*</span>
                          </label>
                          <select
                            id="YearOfReceipt"
                            name="YearOfReceipt"
                            className={`form-select form-select-sm ${errors.YearOfReceipt && touched.YearOfReceipt ? 'is-invalid' : ''}`}
                            value={formData.YearOfReceipt}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={readOnly}
                          >
                            <option value="">Select Year</option>
                            {yearOptions.map(year => (
                              <option key={year} value={year}>{year}</option>
                            ))}
                          </select>
                          {errors.YearOfReceipt && touched.YearOfReceipt && (
                            <div className="text-danger small mt-1">{errors.YearOfReceipt}</div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="col-12 col-md-6 pb-3">
                          <label htmlFor="Percentage" className="form-label">
                            Percentage/CGPA
                          </label>
                          <input
                            type="text"
                            id="Percentage"
                            name="Percentage"
                            className={`form-control form-control-sm ${errors.Percentage && touched.Percentage ? 'is-invalid' : ''}`}
                            placeholder="e.g., 85% or 8.5 CGPA"
                            value={formData.Percentage}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={readOnly}
                            maxLength={20}
                          />
                          {errors.Percentage && touched.Percentage && (
                            <div className="text-danger small mt-1">{errors.Percentage}</div>
                          )}
                        </div>
                      </>
                    )}

                    {/* Document Upload - Only show if Degree received */}
                    {formData.DegreeReceived && !formData.IsPursuing && (
                      <>
                        <div className="col-12 col-md-12">
                          <FileUploadField
                            name="documents"
                            label="Upload Degree/Marksheet"
                            readOnly={readOnly}
                            onFileDownload={onFileDownload}
                            onFileView={onFileView}
                            maxDocCount={formConfig?.maxDocCount || 1}
                            allowedDocTypes={formConfig?.allowedDocTypes || '.pdf,.png,.jpeg,.jpg'}
                            maxDocSizeInKB={formConfig?.maxDocSizeInKB || 5000}
                            existingFilesLabel="Degree/Marksheet"
                            entryId={formData.EntryId}
                          />
                        </div>
                      </>
                    )}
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

export default AddEducationalModal;
