import React, { useEffect } from "react";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { ErrorMessage, FastField, useFormikContext } from "formik"; // Import Formik components
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";

const PanDetails = ({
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
        // Clear all other fields when "Applied for PAN" is checked using getInitialValues
        const initialValues = PanDetails.getInitialValues();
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
                      PAN Number
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="text-dark py-1">
                      {values.PanNumber || '-'}
                    </div>
                  </div>
                </>
              )}
              
              {isAppliedFor && (
                <>
                  <div className="col-12 col-md-2">
                    <label className="form-label fw-semibold mb-0">
                      Applied for PAN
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
              label={<span>Upload Pan Card<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig.maxDocCount ?? 1}
              allowedDocTypes={formConfig.allowedDocTypes ?? "*"}
              existingFilesLabel="Pan Card"
            />
          )}
        </div>
      );
    }

    // Editable mode JSX
    return (
      <div className="compact-form" style={{ width: '100%' }}>
        {/* PAN Number and Applied For Checkbox in same row */}
        <div className="mb-3">
          <div className="row align-items-center">
            {/* PAN Number Field */}
            {!isAppliedFor && (
              <>
                <div className="col-12 col-md-2">
                  <label htmlFor="PanNumber" className="form-label fw-semibold mb-0">
                    PAN Number<span className="text-danger">*</span>
                  </label>
                </div>
                <div className="col-12 col-md-4">
                  <FastField name="PanNumber">
                    {({ field, meta }) => (
                      <input
                        type="text"
                        id="PanNumber"
                        {...field}
                        className={`form-control form-control-sm ${
                          meta.touched && meta.error ? "is-invalid" : ""
                        }`}
                        placeholder="Enter PAN number"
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
                Applied for PAN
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
                  name="PanNumber"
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
    
        {/* PAN Document Upload */}
        {!isAppliedFor && (
          <FileUploadField
            id="Documents"
            name="Documents"
            label={<span>Upload PAN Card<span className="text-danger">*</span></span>}
            readOnly={readOnly}
            onFileDownload={onFileDownload}
            onFileView={onFileView}
            maxDocSizeInKB={formConfig.maxDocSizeInKB ?? 5000}
            maxDocCount={formConfig.maxDocCount ?? 1}
            allowedDocTypes={formConfig.allowedDocTypes ?? "*"}
            existingFilesLabel="Pan Card"
          />
        )}
      </div>
    );
    
};

/**
 * Dynamic Validation Schema for AadhaarDetails
 */
PanDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    AppliedFor: Yup.boolean(),
    PanNumber: Yup.string()
      .when("AppliedFor", {
        is: true,
        then: (schema) => schema.notRequired(),
        otherwise: (schema) =>
          schema
            .required("PAN is required")
            .matches(
              /^[A-Z]{5}[0-9]{4}[A-Z]$/,
              "Invalid PAN format"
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
PanDetails.getInitialValues = () => {
  return {
    AppliedFor: false,
    PanNumber: '',
    Documents: []
  };
};
export default PanDetails;
