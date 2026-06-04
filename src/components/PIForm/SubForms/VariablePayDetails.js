import React, { useEffect } from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { CashStack } from "react-bootstrap-icons";

const VariablePayDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
  const { values, setFieldValue } = useFormikContext();

  // Check if user received variable pay
  const receivedVariablePay = !!values.IsVariablePay;

  // Clear variable pay details when "No" is selected
  useEffect(() => {
    if(!!readOnly)return;
    if (!receivedVariablePay) {
      setFieldValue("Documents", []);
      setFieldValue("VariablePayoutPeriod", "");
    }
  }, [receivedVariablePay, setFieldValue]);

  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <CashStack className="me-2" size={20} style={{ color: "#ffc107" }} />
          Proof of Variable Pay
        </h6> */}

        <div className="mb-3">
          <label className="form-label fw-semibold mb-2"> Did you receive any Variable Pay, Bonus, or Cash Incentive during the period being verified?
          </label>
          <div className="text-dark py-1">
            {values.IsVariablePay ? 'Yes' : 'No'}
          </div>
        </div>

        {receivedVariablePay && (
          <>
            <div className="mb-3">
              <label className="form-label fw-semibold mb-1">
                Payout Date/Period
              </label>
              <div className="text-dark py-1">
                {values.VariablePayoutPeriod || '-'}
              </div>
            </div>

            <div className="mb-3">
              <FileUploadField
                label="Upload Proof of Variable Pay"
                readOnly={readOnly}
                onFileDownload={onFileDownload}
                onFileView={onFileView}
                maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
                maxDocCount={formConfig?.maxDocCount?? 1}
                allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
                existingFilesLabel="Proof of Variable Pay"
              />
            </div>
          </>
        )}
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
        <CashStack className="me-2" size={20} style={{ color: "#ffc107" }} />
        Proof of Variable Pay
      </h6> */}

      {/* Did you receive any Variable Pay? */}
      <div className="mb-3">
        <label className="form-label fw-semibold mb-2"> Did you receive any Variable Pay, Bonus, or Cash Incentive during the period being verified?
        </label>
        <FastField name="IsVariablePay">
          {({ field, form }) => (
            <div className="d-flex gap-3 mb-2">
              <div className="form-check">
                <input
                  type="radio"
                  id="receivedVariablePayYes"
                  className="form-check-input"
                  checked={field.value === true}
                  onChange={() => form.setFieldValue(field.name, true)}
                />
                <label htmlFor="receivedVariablePayYes" className="form-check-label">
                  Yes
                </label>
              </div>
              <div className="form-check">
                <input
                  type="radio"
                  id="receivedVariablePayNo"
                  className="form-check-input"
                  checked={field.value === false}
                  onChange={() => form.setFieldValue(field.name, false)}
                />
                <label htmlFor="receivedVariablePayNo" className="form-check-label">
                  No
                </label>
              </div>
            </div>
          )}
        </FastField>
        <ErrorMessage
          name="IsVariablePay"
          component="div"
          className="text-danger small mt-1"
        />
      </div>

      {/* Conditional Fields - Show only if Yes */}
      {receivedVariablePay && (
        <>
          {/* Instructions */}
          <div className="alert alert-info small mb-3" role="alert">
            <strong>Instructions:</strong> Please upload the document showing the cash payout (e.g., Annual Bonus Letter, Commission Statement, or specific payslip). PDF format is preferred.
          </div>

          {/* Payout Date/Period */}
          <div className="mb-3">
            <label htmlFor="VariablePayoutPeriod" className="form-label fw-semibold mb-1">
              Payout Date/Period
            </label>
            <FastField name="VariablePayoutPeriod">
              {({ field, meta }) => (
                <input
                  type="text"
                  id="VariablePayoutPeriod"
                  {...field}
                  className={`form-control form-control-sm ${
                    meta.touched && meta.error ? "is-invalid" : ""
                  }`}
                  placeholder="e.g., Dec 2024 or FY2024"
                  value={field.value || ""}
                />
              )}
            </FastField>
            <ErrorMessage
              name="VariablePayoutPeriod"
              component="div"
              className="text-danger small mt-1"
            />
            <small className="text-muted d-block mt-1">
              Enter the date the payment was received or the period it covers
            </small>
          </div>

          {/* Proof of Variable Pay Upload */}
          <div className="mb-3">
            <FileUploadField
              id="Documents"
              name="Documents"
              label={<span>Upload Proof of Variable Pay<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig?.maxDocCount?? 1}
              allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
              existingFilesLabel="Proof of Variable Pay"
            />
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Dynamic Validation Schema for VariablePayDetails
 */
VariablePayDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    IsVariablePay: Yup.boolean().required(
      "Please specify if you received any variable pay, bonus, or cash incentive"
    ),
    Documents: Yup.mixed().when("IsVariablePay", {
      is: true,
      then: () =>
        fileUploadSchema({
          isRequired: true,
          maxFileSizeInKB: formConfig?.maxDocSizeInKB ?? 5 * 1024,
          maxCount: 1,
          allowedFileTypes: formConfig?.allowedDocTypes ?? ".pdf",
        }),
      otherwise: () => Yup.mixed().notRequired(),
    }),
    VariablePayoutPeriod: Yup.string().when("IsVariablePay", {
      is: true,
      then: (schema) =>
        schema
          .required("Payout date/period is required")
          .min(3, "Payout date/period must be at least 3 characters")
          .max(50, "Payout date/period must not exceed 50 characters"),
      otherwise: (schema) => schema.notRequired(),
    }),
  });

  return fieldSchema;
};

/**
 * Get initial values for VariablePayDetails component
 * @returns {Object} Initial values for VariablePayDetails form
 */
VariablePayDetails.getInitialValues = () => {
  return {
    IsVariablePay: false,
    Documents: [],
    VariablePayoutPeriod: "",
  };
};

export default VariablePayDetails;
