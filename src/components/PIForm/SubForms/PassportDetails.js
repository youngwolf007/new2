import React, { useEffect } from "react";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { ErrorMessage, FastField, useFormikContext } from "formik"; // Import Formik components

const PassportDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext();
 
  useEffect(() => {
    if(!!readOnly)return;
    if (values.HasPassport === undefined) {
      setFieldValue('HasPassport', false);
    }
  }, [values.HasPassport, setFieldValue]);

  // Check if "Has Passport" is No (false)
  const hasPassport = values?.HasPassport === true;

  // When HasPassport changes to false, clear all other fields using getInitialValues
  useEffect(() => {
    if(!!readOnly)return;
    if (!hasPassport) {
      const initialValues = PassportDetails.getInitialValues();
      Object.keys(initialValues).forEach((key) => {
        if (key !== 'HasPassport') {
          setFieldValue(key, initialValues[key]);
          setFieldTouched(key, false);
        }
      });
    }
  }, [hasPassport, setFieldValue, setFieldTouched]);

  // Helper function for date formatting
  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', { 
        day: '2-digit', 
        month: '2-digit', 
        year: 'numeric' 
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: '100%' }}>
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Do you have Passport?
              </label>
            </div>
            <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                {values.HasPassport === true ? 'Yes' : 'No'}
              </div>
            </div>
            {hasPassport && (
              <>
                <div className="col-12 col-md-3">
                  <label className="form-label fw-semibold mb-0">
                    Passport Number
                  </label>
                </div>
                <div className="col-12 col-md-3">
                  <div className="text-dark py-1">
                    {values.PassportNumber || '-'}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {hasPassport && (
          <>
            <div className="mb-3">
              <div className="row align-items-center">
                <div className="col-12 col-md-3">
                  <label className="form-label fw-semibold mb-0">Issue Date</label>
                </div>
                <div className="col-12 col-md-3">
                  <div className="text-dark py-1">
                    {formatDate(values.IssueDate)}
                  </div>
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label fw-semibold mb-0">Expiry Date</label>
                </div>
                <div className="col-12 col-md-3">
                  <div className="text-dark py-1">
                    {formatDate(values.ExpiryDate)}
                  </div>
                </div>
              </div>
            </div>
            
            <FileUploadField
              id="Documents"
              name="Documents"
              label={<span>Upload Passport<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig.maxDocCount ?? 1}
              allowedDocTypes={formConfig.allowedDocTypes ?? "*"}
              existingFilesLabel="Passport"
            />
          </>
        )}
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: '100%' }}>
      {/* Do you have Passport? and Passport Number in same row */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-3">
            <label className="form-label fw-semibold mb-0">
              Do you have Passport?
            </label>
          </div>
          <div className="col-12 col-md-3">
            <FastField name="HasPassport">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                  <div className="form-check">
                    <input
                      type="radio"
                      id="HasPassportYes"
                      className="form-check-input"
                      checked={field.value === true}
                      onChange={() => form.setFieldValue(field.name, true)}
                      style={{
                        minWidth: '18px',
                        minHeight: '18px'
                      }}
                    />
                    <label
                      htmlFor="HasPassportYes"
                      className="form-check-label ms-1"
                      style={{ 
                        cursor: "pointer",
                        fontSize: window.innerWidth < 576 ? '0.875rem' : '1rem'
                      }}
                    >
                      Yes
                    </label>
                  </div>
                  <div className="form-check">
                    <input
                      type="radio"
                      id="HasPassportNo"
                      className="form-check-input"
                      checked={field.value === false}
                      onChange={() => form.setFieldValue(field.name, false)}
                      style={{
                        minWidth: '18px',
                        minHeight: '18px'
                      }}
                    />
                    <label
                      htmlFor="HasPassportNo"
                      className="form-check-label ms-1"
                      style={{ 
                        cursor: "pointer",
                        fontSize: window.innerWidth < 576 ? '0.875rem' : '1rem'
                      }}
                    >
                      No
                    </label>
                  </div>
                </div>
              )}
            </FastField>
          </div>
          {hasPassport && (
            <>
              <div className="col-12 col-md-3">
                <label htmlFor="PassportNumber" className="form-label fw-semibold mb-0">
                  Passport Number<span className="text-danger">*</span>
                </label>
              </div>
              <div className="col-12 col-md-3">
                <FastField name="PassportNumber">
                  {({ field, meta }) => (
                    <input
                      type="text"
                      id="PassportNumber"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter Passport number"
                      maxLength={20}
                      value={field.value || ""}
                    />
                  )}
                </FastField>
              </div>
            </>
          )}
        </div>
        <div className="row">
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="HasPassport"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          {hasPassport && (
            <>
              <div className="d-none d-md-block col-md-3"></div>
              <div className="col-12 col-md-3">
                <ErrorMessage
                  name="PassportNumber"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Issue Date and Expiry Date in same row */}
      {hasPassport && (
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label htmlFor="IssueDate" className="form-label fw-semibold mb-0">
                Issue Date<span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-3">
              <FastField name="IssueDate">
                {({ field, meta }) => (
                  <input
                    type="date"
                    id="IssueDate"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    value={field.value || ""}
                  />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-3">
              <label htmlFor="ExpiryDate" className="form-label fw-semibold mb-0">
                Expiry Date<span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-3">
              <FastField name="ExpiryDate">
                {({ field, meta }) => (
                  <input
                    type="date"
                    id="ExpiryDate"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    value={field.value || ""}
                  />
                )}
              </FastField>
            </div>
          </div>
          <div className="row">
            <div className="d-none d-md-block col-md-3"></div>
            <div className="col-12 col-md-3">
              <ErrorMessage
                name="IssueDate"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-3"></div>
            <div className="col-12 col-md-3">
              <ErrorMessage
                name="ExpiryDate"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>
      )}

      {/* Passport Document Upload */}
      {hasPassport && (
        <FileUploadField
          id="Documents"
          name="Documents"
          label=<span>Upload Passport<span className="text-danger">*</span></span>
          readOnly={readOnly}
          onFileDownload={onFileDownload}
          onFileView={onFileView}
          maxDocSizeInKB={formConfig.maxDocSizeInKB ?? 5000}
          maxDocCount={formConfig.maxDocCount ?? 1}
          allowedDocTypes={formConfig.allowedDocTypes ?? "*"}
        />
      )}
    </div>
  );
};

/**
 * Dynamic Validation Schema for PassportDetails
 */
PassportDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    HasPassport: Yup.boolean().required("Please select if you have a passport"),
    PassportNumber: Yup.string().when("HasPassport", {
      is: true,
      then: (schema) =>
        schema
          .required("Passport number is required")
          .matches(
            /^[A-Z0-9]{6,20}$/,
            "Invalid Passport number format"
          ),
      otherwise: (schema) => schema.notRequired(),
    }),
    IssueDate: Yup.date().nullable().when("HasPassport", {
      is: true,
      then: (schema) =>
        schema
          .required("Issue date is required")
          .max(new Date(), "Issue date cannot be in the future"),
      otherwise: (schema) => schema.notRequired(),
    }),
    ExpiryDate: Yup.date().nullable().when("HasPassport", {
      is: true,
      then: (schema) =>
        schema
          .required("Expiry date is required")
          .min(
            Yup.ref("IssueDate"),
            "Expiry date must be after issue date"
          ),
      otherwise: (schema) => schema.notRequired(),
    }),
    Documents: Yup.mixed().when("HasPassport", {
      is: true,
      then: (schema) =>
        fileUploadSchema({
          isRequired: true,
          maxFileSizeInKB: formConfig.maxDocSizeInKB ?? 5 * 1024,
          maxCount: formConfig.maxDocCount ?? 1,
          allowedFileTypes: formConfig.allowedDocTypes ?? '*'
        }),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  return fieldSchema;
};

/**
 * Get initial values for PassportDetails component
 * @returns {Object} Initial values for PassportDetails form
 */
PassportDetails.getInitialValues = () => {
  return {
    HasPassport: false,
    PassportNumber: null,
    IssueDate: null,
    ExpiryDate: null,
    Documents: []
  };
};

export default PassportDetails;