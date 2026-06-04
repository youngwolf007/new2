import React, { useEffect } from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { GraphUpArrow } from "react-bootstrap-icons";

const StockEquityDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
  const { values, setFieldValue } = useFormikContext();

  // Check if user holds stock/equity compensation
  const holdsStockEquity = values?.IsStockEquityHolder === true;

  // Clear stock/equity details when "No" is selected
  useEffect(() => {
    if(!!readOnly)return;
    if (!holdsStockEquity) {
      setFieldValue("EquityTypeBrokerage", "");
      setFieldValue("Documents", []);
    }
  }, [holdsStockEquity, setFieldValue]);

  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <GraphUpArrow className="me-2" size={20} style={{ color: "#6f42c1" }} />
          Stock/Equity Proof
        </h6> */}

        <div className="mb-3">
          <label className="form-label fw-semibold mb-2"> Do you hold or receive compensation in the form of Stock, RSUs, or Stock Options?
          </label>
          <div className="text-dark py-1">
            {values.IsStockEquityHolder === true ? 'Yes' : 'No'}
          </div>
        </div>

        {holdsStockEquity && (
          <>

            <div className="mb-3">
              <label className="form-label fw-semibold mb-1">
                Equity Type & Brokerage
              </label>
              <div className="text-dark py-1">
                {values.EquityTypeBrokerage || '-'}
              </div>
            </div>

            <div className="mb-3">
              <FileUploadField
                id="Documents"
                name="Documents"
                label={<span>Upload Equity Grant or Vesting Statement<span className="text-danger">*</span></span>}
                readOnly={readOnly}
                onFileDownload={onFileDownload}
                onFileView={onFileView}
                maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
                maxDocCount={formConfig?.maxDocCount ?? 1}
                allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
                existingFilesLabel="Equity Grant or Vesting Statement"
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
        <GraphUpArrow className="me-2" size={20} style={{ color: "#6f42c1" }} />
        Stock/Equity Proof
      </h6> */}

      {/* Do you hold or receive compensation in the form of Stock, RSUs, or Stock Options? */}
      <div className="mb-3">
        <label className="form-label fw-semibold mb-2">Do you hold or receive compensation in the form of Stock, RSUs, or Stock Options?
        </label>
        <FastField name="IsStockEquityHolder">
          {({ field, form }) => (
            <div className="d-flex gap-3 mb-2">
              <div className="form-check">
                <input
                  type="radio"
                  id="holdsStockEquityYes"
                  className="form-check-input"
                  checked={field.value === true}
                  onChange={() => form.setFieldValue(field.name, true)}
                />
                <label htmlFor="holdsStockEquityYes" className="form-check-label">
                  Yes
                </label>
              </div>
              <div className="form-check">
                <input
                  type="radio"
                  id="holdsStockEquityNo"
                  className="form-check-input"
                  checked={field.value === false}
                  onChange={() => form.setFieldValue(field.name, false)}
                />
                <label htmlFor="holdsStockEquityNo" className="form-check-label">
                  No
                </label>
              </div>
            </div>
          )}
        </FastField>
        <ErrorMessage
          name="IsStockEquityHolder"
          component="div"
          className="text-danger small mt-1"
        />
      </div>

      {/* Conditional Fields - Show only if Yes */}
      {holdsStockEquity && (
        <>
          {/* Instructions */}
          <div className="alert alert-info small mb-3" role="alert">
            <strong>Instructions:</strong> Please provide details about your equity compensation and upload the official grant or vesting statement document.
          </div>

          {/* Equity Type & Brokerage */}
          <div className="mb-3">
            <label htmlFor="EquityTypeBrokerage" className="form-label fw-semibold mb-1">
              Equity Type & Brokerage
            </label>
            <FastField name="EquityTypeBrokerage">
              {({ field, meta }) => (
                <input
                  type="text"
                  id="EquityTypeBrokerage"
                  {...field}
                  className={`form-control form-control-sm ${
                    meta.touched && meta.error ? "is-invalid" : ""
                  }`}
                  placeholder='e.g., "RSUs held at Fidelity" or "Stock Options at E*TRADE"'
                  value={field.value || ""}
                />
              )}
            </FastField>
            <ErrorMessage
              name="EquityTypeBrokerage"
              component="div"
              className="text-danger small mt-1"
            />
            <small className="text-muted">
              State the equity type (e.g., RSU, Option, ESPP) and the platform where it is held
            </small>
          </div>

          {/* Equity Grant or Vesting Statement Upload */}
          <div className="mb-3">
            <FileUploadField
              label={<span>Upload Equity Grant or Vesting Statement<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig.maxDocCount ?? 1}
              allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
              existingFilesLabel="Equity Grant or Vesting Statement"
            />
            <small className="text-muted d-block mt-1">
              Upload the official document showing the number of shares/units awarded and the vesting schedule (e.g., Grant Letter)
            </small>
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Dynamic Validation Schema for StockEquityDetails
 */
StockEquityDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    IsStockEquityHolder: Yup.boolean().required(
      "Please specify if you hold or receive stock/equity compensation"
    ),
    EquityTypeBrokerage: Yup.string().when("IsStockEquityHolder", {
      is: true,
      then: (schema) =>
        schema
          .required("Equity type and brokerage information is required")
          .min(5, "Please provide at least 5 characters")
          .max(200, "Equity type and brokerage must not exceed 200 characters"),
      otherwise: (schema) => schema.notRequired(),
    }),
    Documents: Yup.mixed().when("IsStockEquityHolder", {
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
  });

  return fieldSchema;
};

/**
 * Get initial values for StockEquityDetails component
 * @returns {Object} Initial values for StockEquityDetails form
 */
StockEquityDetails.getInitialValues = () => {
  return {
    IsStockEquityHolder: false,
    EquityTypeBrokerage: "",
    Documents: [],
  };
};

export default StockEquityDetails;
