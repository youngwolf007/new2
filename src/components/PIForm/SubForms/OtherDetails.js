import React from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { InfoCircleFill } from "react-bootstrap-icons";

// Notice period options
const noticePeriodOptions = [
  { label: "Immediate", value: "Immediate" },
  { label: "15 Days", value: "15 Days" },
  { label: "1 Month", value: "1 Month" },
  { label: "2 Months", value: "2 Months" },
  { label: "3 Months", value: "3 Months" },
  { label: "More than 3 Months", value: "More than 3 Months" },
];

const OtherDetails = ({ readOnly, formConfig }) => {
  const { values } = useFormikContext();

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
      <div className="compact-form" style={{ width: "100%" }}>
        {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <InfoCircleFill className="me-2" size={20} style={{ color: "#17a2b8" }} />
          Other Details
        </h6> */}

        {/* Row 1: Physically Challenged & Interviewed Before */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Are you physically challenged?
              </label>
            </div>
            <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                {values.IsPhysicallyChallenged === true ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Interviewed by us before?
              </label>
            </div>
            <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                {values.IsInterviewedBefore === true ? 'Yes' : 'No'}
              </div>
            </div>
          </div>

          {/* Conditional Details Row */}
          {(values?.IsPhysicallyChallenged === true || values?.IsInterviewedBefore === true) && (
            <div className="row align-items-center mt-2">
              {values?.IsPhysicallyChallenged === true && (
                <>
                  <div className="col-12 col-md-3">
                    <label className="form-label fw-semibold mb-0">Details</label>
                  </div>
                  <div className="col-12 col-md-3">
                    <div className="text-dark py-1" style={{whiteSpace: 'pre-wrap'}}>
                      {values.PhysicallyChallengedDetails || '-'}
                    </div>
                  </div>
                </>
              )}
              {!values?.IsPhysicallyChallenged && (
                <>
                  <div className="d-none d-md-block col-md-3"></div>
                  <div className="d-none d-md-block col-md-3"></div>
                </>
              )}
              {values?.IsInterviewedBefore === true && (
                <>
                  <div className="col-12 col-md-3">
                    <label className="form-label fw-semibold mb-0">When?</label>
                  </div>
                  <div className="col-12 col-md-3">
                    <div className="text-dark py-1">
                      {formatDate(values.InterviewedBeforeWhen)}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Row 2: Relative in Company & Notice Period */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Do you have any relative working in the company?
              </label>
            </div>
            <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                {values.HasRelativeInCompany === true ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="col-12 col-md-2">
              <label className="form-label fw-semibold mb-0">Notice Period</label>
            </div>
            <div className="col-12 col-md-4">
              <div className="text-dark py-1">
                {noticePeriodOptions.find(opt => opt.value === values.NoticePeriod)?.label || values.NoticePeriod || '-'}
              </div>
            </div>
          </div>
        </div>

        {/* Conditional Relative Details */}
        {values?.HasRelativeInCompany === true && (
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-3">
                <label className="form-label fw-semibold mb-0">Relative Name</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.RelativeName || '-'}
                </div>
              </div>
            </div>
            <div className="row align-items-center mt-2">
              <div className="col-12 col-md-3">
                <label className="form-label fw-semibold mb-0">Relative Company ID</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.RelativeCompanyId || '-'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Row 3: Criminal Proceedings */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Are you involved in any criminal proceedings?
              </label>
            </div>
            <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                {values.HasCriminalProceedings === true ? 'Yes' : 'No'}
              </div>
            </div>
          </div>
        </div>

        {/* Conditional Criminal Proceedings Details */}
        {values?.HasCriminalProceedings === true && (
          <div className="mb-3">
            <div className="row">
              <div className="col-sm-3">
                <label className="form-label fw-semibold">Details</label>
              </div>
              <div className="col-sm-9">
                <div className="text-dark py-1" style={{whiteSpace: 'pre-wrap', minHeight: '50px'}}>
                  {values.CriminalProceedingsDetails || '-'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
        <InfoCircleFill className="me-2" size={20} style={{ color: "#17a2b8" }} />
        Other Details
      </h6> */}

      {/* Row 1: Physically Challenged & Interviewed Before */}
      <div className="mb-3">
        <div className="row align-items-center">
          {/* Are you physically challenged? */}
          <div className="col-12 col-md-3">
            <label className="form-label fw-semibold mb-0">
              Are you physically challenged?<span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-3">
            <FastField name="IsPhysicallyChallenged">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="physicallyChallengedYes"
                        name={field.name}
                        className="form-check-input"
                        value="true"
                        checked={field.value === true}
                        onChange={() => {
                          form.setFieldValue(field.name, true);
                        }}
                      />
                      <label htmlFor="physicallyChallengedYes" className="form-check-label">
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="physicallyChallengedNo"
                        name={field.name}
                        className="form-check-input"
                        value="false"
                        checked={field.value === false}
                        onChange={() => {
                          form.setFieldValue(field.name, false);
                          form.setFieldValue("PhysicallyChallengedDetails", "");
                        }}
                      />
                      <label htmlFor="physicallyChallengedNo" className="form-check-label">
                        No
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>

          {/* Have you been interviewed by us before? */}
          <div className="col-12 col-md-3">
            <label className="form-label fw-semibold mb-0">
              Interviewed by us before? <span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-3">
            <FastField name="IsInterviewedBefore">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="interviewedBeforeYes"
                        name={field.name}
                        className="form-check-input"
                        value="true"
                        checked={field.value === true}
                        onChange={() => {
                          form.setFieldValue(field.name, true);
                        }}
                      />
                      <label htmlFor="interviewedBeforeYes" className="form-check-label">
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="interviewedBeforeNo"
                        name={field.name}
                        className="form-check-input"
                        value="false"
                        checked={field.value === false}
                        onChange={() => {
                          form.setFieldValue(field.name, false);
                          form.setFieldValue("InterviewedBeforeWhen", null);
                        }}
                      />
                      <label htmlFor="interviewedBeforeNo" className="form-check-label">
                        No
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>
        </div>
        <div className="row">
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="IsPhysicallyChallenged"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="IsInterviewedBefore"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>

        {/* Conditional Details Row */}
        {(values?.IsPhysicallyChallenged === true || values?.IsInterviewedBefore === true) && (
          <div className="row align-items-center mt-2">
            {values?.IsPhysicallyChallenged === true ? (
              <>
                <div className="col-12 col-md-3">
                  <label htmlFor="physicallyChallengedDetails" className="form-label fw-semibold mb-0">
                    Details
                  </label>
                </div>
                <div className="col-12 col-md-3">
                  <FastField name="PhysicallyChallengedDetails">
                    {({ field, meta }) => (
                      <textarea
                        id="physicallyChallengedDetails"
                        {...field}
                        className={`form-control form-control-sm ${
                          meta.touched && meta.error ? "is-invalid" : ""
                        }`}
                        placeholder="Provide details"
                        rows={2}
                        value={field.value || ""}
                      />
                    )}
                  </FastField>
                  <ErrorMessage
                    name="PhysicallyChallengedDetails"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="d-none d-md-block col-md-3"></div>
                <div className="d-none d-md-block col-md-3"></div>
              </>
            )}
            {values?.IsInterviewedBefore === true && (
              <>
                <div className="col-12 col-md-3">
                  <label htmlFor="interviewedBeforeWhen" className="form-label fw-semibold mb-0">
                    When?
                  </label>
                </div>
                <div className="col-12 col-md-3">
                  <FastField name="InterviewedBeforeWhen">
                    {({ field, meta }) => (
                      <input
                        type="date"
                        id="interviewedBeforeWhen"
                        {...field}
                        className={`form-control form-control-sm ${
                          meta.touched && meta.error ? "is-invalid" : ""
                        }`}
                        value={(field.value || "").split("T")[0]}
                      />
                    )}
                  </FastField>
                  <ErrorMessage
                    name="InterviewedBeforeWhen"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Row 2: Relative in Company & Notice Period */}
      <div className="mb-3">
        <div className="row align-items-center">
          {/* Do you have any relative in Samsung? */}
          <div className="col-12 col-md-3">
            <label className="form-label fw-semibold mb-0">
              Relative in Samsung? <span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-3">
            <FastField name="HasRelativeInCompany">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="hasRelativeInCompanyYes"
                        name={field.name}
                        className="form-check-input"
                        value="true"
                        checked={field.value === true}
                        onChange={() => {
                          form.setFieldValue(field.name, true);
                        }}
                      />
                      <label htmlFor="hasRelativeInCompanyYes" className="form-check-label">
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="hasRelativeInCompanyNo"
                        name={field.name}
                        className="form-check-input"
                        value="false"
                        checked={field.value === false}
                        onChange={() => {
                          form.setFieldValue(field.name, false);
                          form.setFieldValue("RelativeName", "");
                          form.setFieldValue("RelativeCompanyId", "");
                        }}
                      />
                      <label htmlFor="hasRelativeInCompanyNo" className="form-check-label">
                        No
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>

          {/* Notice Period */}
          <div className="col-12 col-md-2">
            <label htmlFor="noticePeriod" className="form-label fw-semibold mb-0">
              Notice Period <span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="NoticePeriod">
              {({ field, meta }) => (
                <select
                  id="noticePeriod"
                  {...field}
                  className={`form-select form-select-sm ${
                    meta.touched && meta.error ? "is-invalid" : ""
                  }`}
                  value={field.value || ""}
                >
                  <option value="">Select Notice Period</option>
                  {noticePeriodOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </FastField>
          </div>
        </div>
        <div className="row">
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="HasRelativeInCompany"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="NoticePeriod"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>

        {/* If Yes - Relative Details */}
        {values?.HasRelativeInCompany === true && (
          <div className="row align-items-center mt-2">
            <div className="col-12 col-md-3">
              <label htmlFor="relativeName" className="form-label fw-semibold mb-0">
                Relative Name <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-3">
              <FastField name="RelativeName">
                {({ field, meta }) => (
                  <input
                    type="text"
                    id="relativeName"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter relative name"
                    value={field.value || ""}
                  />
                )}
              </FastField>
              <ErrorMessage
                name="RelativeName"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="relativeCompanyId" className="form-label fw-semibold mb-0">
                Company ID <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="RelativeCompanyId">
                {({ field, meta }) => (
                  <input
                    type="text"
                    id="relativeCompanyId"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter relative company ID"
                    value={field.value || ""}
                  />
                )}
              </FastField>
              <ErrorMessage
                name="RelativeCompanyId"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        )}
      </div>

      {/* Criminal Proceedings */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-3">
            <label className="form-label fw-semibold mb-0">
              Criminal proceedings?<span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-3">
            <FastField name="HasCriminalProceedings">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="criminalProceedingsYes"
                        name={field.name}
                        className="form-check-input"
                        value="true"
                        checked={field.value === true}
                        onChange={() => {
                          form.setFieldValue(field.name, true);
                        }}
                      />
                      <label htmlFor="criminalProceedingsYes" className="form-check-label">
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="criminalProceedingsNo"
                        name={field.name}
                        className="form-check-input"
                        value="false"
                        checked={field.value === false}
                        onChange={() => {
                          form.setFieldValue(field.name, false);
                          form.setFieldValue("CriminalProceedingsDetails", "");
                        }}
                      />
                      <label htmlFor="criminalProceedingsNo" className="form-check-label">
                        No
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>
        </div>
        <div className="row">
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="HasCriminalProceedings"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>

        {/* If Yes - Details */}
        {values?.HasCriminalProceedings === true && (
          <div className="row align-items-center mt-2">
            <div className="col-12 col-md-3">
              <label htmlFor="criminalProceedingsDetails" className="form-label fw-semibold mb-0">
                Details
              </label>
            </div>
            <div className="col-sm-9">
              <FastField name="CriminalProceedingsDetails">
                {({ field, meta }) => (
                  <textarea
                    id="criminalProceedingsDetails"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Provide details about the criminal proceedings"
                    rows={3}
                    value={field.value || ""}
                  />
                )}
              </FastField>
              <ErrorMessage
                name="CriminalProceedingsDetails"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Dynamic Validation Schema for OtherDetails
 */
OtherDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    IsPhysicallyChallenged: Yup.boolean().required(
      "Please specify if you are physically challenged"
    ),
    PhysicallyChallengedDetails: Yup.string().when("IsPhysicallyChallenged", {
      is: true,
      then: (schema) =>
        schema
          .required("Please provide details")
          .min(5, "Details must be at least 5 characters")
          .max(500, "Details must not exceed 500 characters"),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    IsInterviewedBefore: Yup.boolean().required(
      "Please specify if you have been interviewed before"
    ),
    InterviewedBeforeWhen: Yup.date().nullable().when("IsInterviewedBefore", {
      is: true,
      then: (schema) =>
        schema
          .required("Please specify when you were interviewed")
          .max(new Date(), "Interview date cannot be in the future"),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    HasRelativeInCompany: Yup.boolean().required(
      "Please specify if you have any relative in the company"
    ),
    RelativeName: Yup.string().when("HasRelativeInCompany", {
      is: true,
      then: (schema) =>
        schema
          .required("Relative name is required")
          .min(2, "Relative name must be at least 2 characters")
          .max(100, "Relative name must not exceed 100 characters"),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    RelativeCompanyId: Yup.string().when("HasRelativeInCompany", {
      is: true,
      then: (schema) =>
        schema
          .required("Company ID is required")
          .max(50, "Company ID must not exceed 50 characters"),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
    NoticePeriod: Yup.string().required("Notice period is required"),
    HasCriminalProceedings: Yup.boolean().required(
      "Please specify if you have been involved in criminal proceedings"
    ),
    CriminalProceedingsDetails: Yup.string().when("HasCriminalProceedings", {
      is: true,
      then: (schema) =>
        schema
          .required("Please provide details")
          .min(5, "Details must be at least 5 characters")
          .max(500, "Details must not exceed 500 characters"),
      otherwise: (schema) => schema.notRequired().nullable(),
    }),
  });

  return fieldSchema;
};

/**
 * Get initial values for OtherDetails component
 * @returns {Object} Initial values for OtherDetails form
 */
OtherDetails.getInitialValues = () => {
  return {
    IsPhysicallyChallenged: false,
    PhysicallyChallengedDetails: null,
    IsInterviewedBefore: false,
    InterviewedBeforeWhen: null,
    HasRelativeInCompany: false,
    RelativeName: null,
    RelativeCompanyId: null,
    NoticePeriod: "",
    HasCriminalProceedings: false,
    CriminalProceedingsDetails: null,
  };
};

export default OtherDetails;
