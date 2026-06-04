import React, { useEffect } from "react";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { ErrorMessage, FastField, useFormikContext } from "formik"; // Import Formik components
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";

const AdharDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
    const { initialValues,values,setFieldValue,setFieldTouched}= useFormikContext();
  useEffect(() => {
    if(!!readOnly)return;
    if (values.AppliedFor === undefined) {
      setFieldValue('AppliedFor', false);
    }
    //console.log('values are');
    //console.log(values);
    //console.log('initialValues are :');
    //console.log(initialValues);

  },[values.AppliedFor, setFieldValue]);
  // Check if "Applied For" is checked
  const isAppliedFor = values?.AppliedFor === true;
      // When appliedFor changes, override all other field values
    useEffect(() => {
      if(!!readOnly)return;
      if (isAppliedFor) {
        // Clear all other fields when "Applied for Aadhaar" is checked using getInitialValues
        const initialValues = AdharDetails.getInitialValues();
        Object.keys(initialValues).forEach((key) => {
          if (key !== 'AppliedFor') {
            setFieldValue(key, initialValues[key]);
            setFieldTouched(key, false);
          }
        });
      }
    }, [isAppliedFor, setFieldValue, setFieldTouched]);
    // Read-only mode JSX
    if (readOnly) {
      return (
        <div className="compact-form" style={{ width: '100%' }}>
          <div className="mb-3">
            <div className="row align-items-center">
              {!isAppliedFor && (
                <>
                  <div className="col-12 col-md-2">
                    <label className="form-label fw-semibold mb-0">
                      Aadhaar Number
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="text-dark py-1">
                      {values.AdharNumber || '-'}
                    </div>
                  </div>
                </>
              )}
              
              {isAppliedFor && (
                <>
                  <div className="col-12 col-md-2">
                    <label className="form-label fw-semibold mb-0">
                      Applied for Aadhaar
                    </label>
                  </div>
                  <div className="col-12 col-md-2">
                    <div className="text-dark py-1">
                      Yes
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          
          {!isAppliedFor && (
            <FileUploadField
              id="Documents"
              name="Documents"
              label={<span>Upload Aadhaar Card<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig.maxDocCount ?? 1}
              allowedDocTypes={formConfig.allowedDocTypes ?? ".pdf"}
              existingFilesLabel="Aadhar Card"
            />
          )}
        </div>
      );
    }

    // Editable mode JSX
    return (
      <div className="compact-form" style={{ width: '100%' }}>
        {/* Aadhaar Number and Applied For Checkbox in same row */}
        <div className="mb-3">
          <div className="row align-items-center">
            {/* Aadhaar Number Field */}
            {!isAppliedFor && (
              <>
                <div className="col-12 col-md-2">
                  <label htmlFor="AdharNumber" className="form-label fw-semibold mb-0">
                    Aadhaar Number<span className="text-danger">*</span>
                  </label>
                </div>
                <div className="col-12 col-md-4">
                  <FastField name="AdharNumber">
                    {({ field, meta }) => (
                      <input
                        type="text"
                        id="AdharNumber"
                        {...field}
                        className={`form-control form-control-sm ${
                          meta.touched && meta.error ? "is-invalid" : ""
                        }`}
                        placeholder="Enter 12-digit Aadhaar number"
                        maxLength={12}
                        value={field.value || ""}
                      />
                    )}
                  </FastField>
                </div>
              </>
            )}
            
            {/* Applied For Checkbox */}
            <div className="col-12 col-md-2">
              <label
                htmlFor="AppliedFor"
                className="form-label fw-semibold mb-0"
                style={{ cursor: "pointer" }}
              >
                Applied for Aadhaar
              </label>
            </div>
            <div className="col-12 col-md-2">
              <FastField name="AppliedFor">
                {({ field, form }) => (
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="AppliedFor"
                      className="form-check-input"
                      checked={field.value || false}
                      onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                      style={{
                        minWidth: '20px',
                        minHeight: '20px'
                      }}
                    />
                  </div>
                )}
              </FastField>
            </div>
          </div>
          
          {/* Error Messages Row */}
          <div className="row">
            {!isAppliedFor && (
              <div className="col-12 col-md-6">
                <ErrorMessage
                  name="AdharNumber"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>
            )}
            <div className="col-12 col-md-4 offset-md-2">
              <ErrorMessage
                name="AppliedFor"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>
    
        {/* Aadhaar Document Upload */}
        {!isAppliedFor && (
          <FileUploadField
            id="Documents"
            name="Documents"
            label=<span>Upload Aadhaar Card <span className="text-danger">*</span></span>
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
 * Dynamic Validation Schema for AadhaarDetails
 */
AdharDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    AppliedFor: Yup.boolean(),
    AdharNumber: Yup.string()
      .when("AppliedFor", {
        is: true,
        then: (schema) => schema.notRequired(),
        otherwise: (schema) =>
          schema
            .required("Aadhaar number is required")
            .matches(
              /^\d{12}$/,
              "Aadhaar number must be exactly 12 digits"
            ),
      }),
    Documents: Yup.mixed().when("AppliedFor", {
      is: true ,
      then: (schema) => schema.notRequired(),     
      otherwise: (schema) =>
        fileUploadSchema({
          isRequired: true, // Since documents are required when 'appliedFor' is false
          maxFileSizeInKB: formConfig.maxDocSizeInKB?? 5*1024, // Example value, adjust based on your needs
          maxCount: formConfig.maxDocCount??1, // Example value, adjust based on your needs
          allowedFileTypes: formConfig.allowedDocTypes??'*'
        }),
    }),
  });

  return fieldSchema;
};
/**
 * Get initial values for PanDetails component
 * @returns {Object} Initial values for PanDetails form
 */
AdharDetails.getInitialValues = () => {
  return {
    AppliedFor: false,
    AdharNumber: '',
    Documents: []
  };
};

export default AdharDetails;
