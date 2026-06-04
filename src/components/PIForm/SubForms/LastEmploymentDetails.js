import React, { useEffect } from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { BriefcaseFill, TelephoneFill, EnvelopeFill } from "react-bootstrap-icons";

const LastEmploymentDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
  const { values, setFieldValue } = useFormikContext();

  // Check if previously employed
  const wasPreviouslyEmployed = values?.WasPreviouslyEmployed === true;
  const isCurrentlyEmployed = values?.LastEmployer?.IsCurrentEmployer === true;

  // Clear employment details when "No" is selected
  useEffect(() => {
    if(!!readOnly)return;
    if (!wasPreviouslyEmployed) {
      setFieldValue("LastEmployer", {
        EntryId: "",
        Employer: "",
        Position: "",
        StartDate: null,
        IsCurrentEmployer: false,
        EndDate: null,
        Reference1: {
          FullName: "",
          Designation: "",
          Relationship: "",
          ContactNumber: "",
          Email: "",
        },
        Reference2: {
          FullName: "",
          Designation: "",
          Relationship: "",
          ContactNumber: "",
          Email: "",
        },
      });
      setFieldValue("Documents", []);
    }
  }, [wasPreviouslyEmployed, setFieldValue]);

  // Clear end date when currently employed is checked
  useEffect(() => {
    if(!!readOnly)return;
    if (isCurrentlyEmployed) {
      setFieldValue("LastEmployer.EndDate", null);
    }
  }, [isCurrentlyEmployed, setFieldValue]);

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
          <BriefcaseFill className="me-2" size={20} style={{ color: "#6c757d" }} />
          Last Employment Details
        </h6> */}

        {/* Previously employed */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label className="form-label fw-semibold mb-0"><BriefcaseFill className="me-2" size={20} style={{ color: "#6c757d" }} /> Previously employed?</label>
            </div>
            <div className="col-12 col-md-2">
              <div className="text-dark py-1">
                {values.WasPreviouslyEmployed === true ? 'Yes' : 'No'}
              </div>
            </div>
            {wasPreviouslyEmployed && (
              <>
                <div className="col-12 col-md-2">
                  <label className="form-label fw-semibold mb-0">Employer Name</label>
                </div>
                <div className="col-sm-6">
                  <div className="text-dark py-1">
                    {values.LastEmployer?.Employer || '-'}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {wasPreviouslyEmployed && (
          <>
            {/* Position and Dates */}
            <div className="mb-3">
              <div className="row align-items-center">
                <div className="col-12 col-md-2">
                  <label className="form-label fw-semibold mb-0">Position</label>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-dark py-1">
                    {values.LastEmployer?.Position || '-'}
                  </div>
                </div>
                <div className="col-12 col-md-2">
                  <label className="form-label fw-semibold mb-0">Start Date</label>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-dark py-1">
                    {formatDate(values.LastEmployer?.StartDate)}
                  </div>
                </div>
              </div>
            </div>

            {/* Currently Employed and End Date */}
            <div className="mb-3">
              <div className="row align-items-center">
                <div className="col-12 col-md-2">
                  <label className="form-label fw-semibold mb-0">Currently Employed?</label>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-dark py-1">
                    {values.LastEmployer?.IsCurrentEmployer === true ? 'Yes' : 'No'}
                  </div>
                </div>
                {!isCurrentlyEmployed && (
                  <>
                    <div className="col-12 col-md-2">
                      <label className="form-label fw-semibold mb-0">End Date</label>
                    </div>
                    <div className="col-12 col-md-4">
                      <div className="text-dark py-1">
                        {formatDate(values.LastEmployer?.EndDate)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* References Section */}
            {(values.LastEmployer?.Reference1?.FullName || values.LastEmployer?.Reference2?.FullName) && (
              <div className="mt-3">
                <h6 className="fw-semibold small mb-2">References</h6>
                <div className="row g-2 small">
                  {values.LastEmployer?.Reference1?.FullName && (
                    <div className={values.LastEmployer?.Reference2?.FullName ? "col-md-6" : "col-md-12"}>
                      <div className="border rounded p-2">
                        <div className="row g-2 mb-1">
                          <div className="col-6">
                            <div className="fw-semibold">{values.LastEmployer.Reference1.FullName}</div>
                          </div>
                          {values.LastEmployer.Reference1.Designation && (
                            <div className="col-6">
                              <div className="text-muted">{values.LastEmployer.Reference1.Designation}</div>
                            </div>
                          )}
                        </div>
                        {values.LastEmployer.Reference1.Relationship && (
                          <div className="text-muted small mb-1">({values.LastEmployer.Reference1.Relationship})</div>
                        )}
                        <div className="row g-2 small">
                          {values.LastEmployer.Reference1.ContactNumber && (
                            <div className="col-6 d-flex align-items-center gap-1">
                              <TelephoneFill size={12} className="text-primary" />
                              <span>{values.LastEmployer.Reference1.ContactNumber}</span>
                            </div>
                          )}
                          {values.LastEmployer.Reference1.Email && (
                            <div className="col-6 d-flex align-items-center gap-1">
                              <EnvelopeFill size={12} className="text-primary" />
                              <span>{values.LastEmployer.Reference1.Email}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  {values.LastEmployer?.Reference2?.FullName && (
                    <div className={values.LastEmployer?.Reference1?.FullName ? "col-md-6" : "col-md-12"}>
                      <div className="border rounded p-2">
                        <div className="row g-2 mb-1">
                          <div className="col-6">
                            <div className="fw-semibold">{values.LastEmployer.Reference2.FullName}</div>
                          </div>
                          {values.LastEmployer.Reference2.Designation && (
                            <div className="col-6">
                              <div className="text-muted">{values.LastEmployer.Reference2.Designation}</div>
                            </div>
                          )}
                        </div>
                        {values.LastEmployer.Reference2.Relationship && (
                          <div className="text-muted small mb-1">({values.LastEmployer.Reference2.Relationship})</div>
                        )}
                        <div className="row g-2 small">
                          {values.LastEmployer.Reference2.ContactNumber && (
                            <div className="col-6 d-flex align-items-center gap-1">
                              <TelephoneFill size={12} className="text-primary" />
                              <span>{values.LastEmployer.Reference2.ContactNumber}</span>
                            </div>
                          )}
                          {values.LastEmployer.Reference2.Email && (
                            <div className="col-6 d-flex align-items-center gap-1">
                              <EnvelopeFill size={12} className="text-primary" />
                              <span>{values.LastEmployer.Reference2.Email}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Documents */}
            <FileUploadField
              id="Documents"
              name="Documents"
              label="Upload Joining/Relieving Letter"
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
              maxDocCount={formConfig?.maxDocCount ?? 3}
              allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
              existingFilesLabel="Joining/Relieving Letter"
            />
          </>
        )}
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
        <BriefcaseFill className="me-2" size={20} style={{ color: "#6c757d" }} />
        Last Employment Details
      </h6> */}

      {/* Were you Previously employed? */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label className="form-label fw-semibold mb-0">
              <BriefcaseFill className="me-2" size={20} style={{ color: "#6c757d" }} /> Previously employed?
            </label>
          </div>
          <div className="col-12 col-md-2">
            <FastField name="WasPreviouslyEmployed">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="previouslyEmployedYes"
                        className="form-check-input"
                        checked={field.value === true}
                        onChange={() => form.setFieldValue(field.name, true)}
                      />
                      <label htmlFor="previouslyEmployedYes" className="form-check-label">
                        Yes
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="previouslyEmployedNo"
                        className="form-check-input"
                        checked={field.value === false}
                        onChange={() => form.setFieldValue(field.name, false)}
                      />
                      <label htmlFor="previouslyEmployedNo" className="form-check-label">
                        No
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>
          {wasPreviouslyEmployed && (
            <>
              <div className="col-12 col-md-2">
                <label htmlFor="LastEmployer.Employer" className="form-label fw-semibold mb-0">
                  Employer Name<span className="text-danger">*</span>
                </label>
              </div>
              <div className="col-sm-6">
                <FastField name="LastEmployer.Employer">
                  {({ field, meta }) => (
                    <input
                        type="text"
                        id="LastEmployer.Employer"
                        {...field}
                        className={`form-control form-control-sm ${
                          meta.touched && meta.error ? "is-invalid" : ""
                        }`}
                        placeholder="Enter employer name"
                        value={field.value || ""}
                      />
                  )}
                </FastField>
              </div>
            </>
          )}
        </div>
        <div className="row">
          <div className="col-12 col-md-2"></div>
          <div className="col-12 col-md-2">
            <ErrorMessage
              name="WasPreviouslyEmployed"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          {wasPreviouslyEmployed && (
            <>
              <div className="col-12 col-md-2"></div>
              <div className="col-sm-6">
                <ErrorMessage
                  name="LastEmployer.Employer"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Employment Details - Show only if Yes */}
      {wasPreviouslyEmployed && (
        <>
          {/* Employer Details Section */}
          <div className="mb-4">
            {/* Designation and Start Date */}
            <div className="mb-3">
              <div className="row align-items-center">
                <div className="col-12 col-md-2">
                  <label htmlFor="LastEmployer.Position" className="form-label fw-semibold mb-0">
                    Position<span className="text-danger">*</span>
                  </label>
                </div>
                <div className="col-12 col-md-4">
                  <FastField name="LastEmployer.Position">
                    {({ field, meta }) => (
                      <input
                          type="text"
                          id="LastEmployer.Position"
                          {...field}
                          className={`form-control form-control-sm ${
                            meta.touched && meta.error ? "is-invalid" : ""
                          }`}
                          placeholder="Enter position title"
                          value={field.value || ""}
                        />
                    )}
                  </FastField>
                </div>
                <div className="col-12 col-md-2">
                  <label htmlFor="LastEmployer.StartDate" className="form-label fw-semibold mb-0">
                    Start Date<span className="text-danger">*</span>
                  </label>
                </div>
                <div className="col-12 col-md-4">
                  <FastField name="LastEmployer.StartDate">
                    {({ field, meta }) => (
                      <input
                          type="date"
                          id="LastEmployer.StartDate"
                          {...field}
                          className={`form-control form-control-sm ${
                            meta.touched && meta.error ? "is-invalid" : ""
                          }`}
                          value={(field.value || "").split("T")[0]}
                        />
                    )}
                  </FastField>
                </div>
              </div>
              <div className="row">
                <div className="col-12 col-md-2"></div>
                <div className="col-12 col-md-4">
                  <ErrorMessage
                    name="LastEmployer.Position"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>
                <div className="col-12 col-md-2"></div>
                <div className="col-12 col-md-4">
                  <ErrorMessage
                    name="LastEmployer.StartDate"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Currently Employed Here and End Date */}
            <div className="mb-3">
              <div className="row align-items-center">
                <div className="col-12 col-md-3">
                  <label htmlFor="LastEmployer.IsCurrentEmployer" className="form-label fw-semibold mb-0">
                    Currently working
                  </label>
                </div>
                <div className="col-sm-1">
                  <FastField name="LastEmployer.IsCurrentEmployer">
                    {({ field, form }) => (
                      <div className="form-check">
                          <input
                            type="checkbox"
                            id="LastEmployer.IsCurrentEmployer"
                            className="form-check-input"
                            checked={field.value || false}
                            onChange={(e) => form.setFieldValue(field.name, e.target.checked)}
                            style={{
                              minWidth: "20px",
                              minHeight: "20px",
                            }}
                          />
                        </div>
                    )}
                  </FastField>
                </div>
                {!isCurrentlyEmployed && (
                  <>
                    <div className="col-12 col-md-2">
                      <label htmlFor="LastEmployer.EndDate" className="form-label fw-semibold mb-0">
                        End Date<span className="text-danger">*</span>
                      </label>
                    </div>
                    <div className="col-sm-6">
                      <FastField name="LastEmployer.EndDate">
                        {({ field, meta }) => (
                          <input
                              type="date"
                              id="LastEmployer.EndDate"
                              {...field}
                              className={`form-control form-control-sm ${
                                meta.touched && meta.error ? "is-invalid" : ""
                              }`}
                              value={(field.value || "").split("T")[0]}
                            />
                        )}
                      </FastField>
                    </div>
                  </>
                )}
              </div>
              <div className="row">
                <div className="col-12 col-md-3"></div>
                <div className="col-sm-1">
                  <ErrorMessage
                    name="LastEmployer.IsCurrentEmployer"
                    component="div"
                    className="text-danger small mt-1"
                  />
                </div>
                {!isCurrentlyEmployed && (
                  <>
                    <div className="d-none d-md-block col-md-2"></div>
                    <div className="col-sm-6">
                      <ErrorMessage
                        name="LastEmployer.EndDate"
                        component="div"
                        className="text-danger small mt-1"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* References Section */}
          <div className="mb-4">
            <h6 className="fw-semibold mb-3" style={{ fontSize: "0.95rem" }}>
              References
            </h6>

            {/* Reference 1 */}
            <div className="border rounded p-3 mb-3" style={{ backgroundColor: "#f8f9fa" }}>
              <h6 className="fw-semibold mb-3 small">Reference 1</h6>

              <div className="mb-2">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference1.FullName" className="form-label fw-semibold mb-0 small">
                      Full Name<span className="text-danger">*</span>
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference1.FullName">
                      {({ field, meta }) => (
                        <input
                            type="text"
                            id="LastEmployer.Reference1.FullName"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter full name"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference1.Designation" className="form-label fw-semibold mb-0 small">
                      Designation
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference1.Designation">
                      {({ field, meta }) => (
                        <input
                            type="text"
                            id="LastEmployer.Reference1.Designation"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter designation"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                </div>
                <div className="row">
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference1.FullName"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference1.Designation"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-2">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference1.Relationship" className="form-label fw-semibold mb-0 small">
                      Relationship
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference1.Relationship">
                      {({ field, meta }) => (
                        <select
                          id="LastEmployer.Reference1.Relationship"
                          {...field}
                          className={`form-select form-select-sm ${
                            meta.touched && meta.error ? "is-invalid" : ""
                          }`}
                          value={field.value || ""}
                        >
                          <option value="">Select relationship</option>
                          <option value="Manager">Manager</option>
                          <option value="Colleague">Colleague</option>
                          <option value="HR">HR</option>
                          <option value="Supervisor">Supervisor</option>
                          <option value="Team Lead">Team Lead</option>
                          <option value="Other">Other</option>
                        </select>
                      )}
                    </FastField>
                  </div>
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference1.ContactNumber" className="form-label fw-semibold mb-0 small">
                      <TelephoneFill size={12} className="me-1" />
                      Contact Number<span className="text-danger">*</span>
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference1.ContactNumber">
                      {({ field, meta }) => (
                        <input
                            type="tel"
                            id="LastEmployer.Reference1.ContactNumber"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter contact number"
                            maxLength={10}
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                </div>
                <div className="row">
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference1.Relationship"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference1.ContactNumber"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-0">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference1.Email" className="form-label fw-semibold mb-0 small">
                      <EnvelopeFill size={12} className="me-1" />
                      Email
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference1.Email">
                      {({ field, meta }) => (
                        <input
                            type="email"
                            id="LastEmployer.Reference1.Email"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter email"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                    <ErrorMessage
                      name="LastEmployer.Reference1.Email"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Reference 2 */}
            <div className="border rounded p-3 mb-3" style={{ backgroundColor: "#f8f9fa" }}>
              <h6 className="fw-semibold mb-3 small">Reference 2</h6>

              <div className="mb-2">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference2.FullName" className="form-label fw-semibold mb-0 small">
                      Full Name<span className="text-danger">*</span>
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference2.FullName">
                      {({ field, meta }) => (
                        <input
                            type="text"
                            id="LastEmployer.Reference2.FullName"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter full name"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference2.Designation" className="form-label fw-semibold mb-0 small">
                      Designation
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference2.Designation">
                      {({ field, meta }) => (
                        <input
                            type="text"
                            id="LastEmployer.Reference2.Designation"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter designation"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                </div>
                <div className="row">
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference2.FullName"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference2.Designation"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-2">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference2.Relationship" className="form-label fw-semibold mb-0 small">
                      Relationship
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference2.Relationship">
                      {({ field, meta }) => (
                        <select
                            id="LastEmployer.Reference2.Relationship"
                            {...field}
                            className={`form-select form-select-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            value={field.value || ""}
                          >
                            <option value="">Select relationship</option>
                            <option value="Manager">Manager</option>
                            <option value="Colleague">Colleague</option>
                            <option value="HR">HR</option>
                            <option value="Supervisor">Supervisor</option>
                            <option value="Team Lead">Team Lead</option>
                            <option value="Other">Other</option>
                          </select>
                      )}
                    </FastField>
                  </div>
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference2.ContactNumber" className="form-label fw-semibold mb-0 small">
                      <TelephoneFill size={12} className="me-1" />
                      Contact Number<span className="text-danger">*</span>
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference2.ContactNumber">
                      {({ field, meta }) => (
                        <input
                            type="tel"
                            id="LastEmployer.Reference2.ContactNumber"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter contact number"
                            maxLength={10}
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                  </div>
                </div>
                <div className="row">
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference2.Relationship"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                  <div className="d-none d-md-block col-md-2"></div>
                  <div className="col-12 col-md-4">
                    <ErrorMessage
                      name="LastEmployer.Reference2.ContactNumber"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>

              <div className="mb-0">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label htmlFor="LastEmployer.Reference2.Email" className="form-label fw-semibold mb-0 small">
                      <EnvelopeFill size={12} className="me-1" />
                      Email
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <FastField name="LastEmployer.Reference2.Email">
                      {({ field, meta }) => (
                        <input
                            type="email"
                            id="LastEmployer.Reference2.Email"
                            {...field}
                            className={`form-control form-control-sm ${
                              meta.touched && meta.error ? "is-invalid" : ""
                            }`}
                            placeholder="Enter email"
                            value={field.value || ""}
                          />
                      )}
                    </FastField>
                    <ErrorMessage
                      name="LastEmployer.Reference2.Email"
                      component="div"
                      className="text-danger small mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Appointment Letter Upload */}
          <div className="mb-3">
            <FileUploadField
              id="appointmentLetter"
              name="Documents"
              label={<span>Upload Appointment Letter<span className="text-danger">*</span></span>}
              readOnly={readOnly}
              onFileDownload={onFileDownload}
              onFileView={onFileView}
              maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 5000}
              maxDocCount={1}
              allowedDocTypes={formConfig?.allowedDocTypes ?? ".pdf"}
              existingFilesLabel="Appointment Letter"
            />
          </div>
        </>
      )}
    </div>
  );
};

/**
 * Dynamic Validation Schema for LastEmploymentDetails
 */
LastEmploymentDetails.getFieldSchema = (formConfig) => {
  const referenceSchema = Yup.object().shape({
    FullName: Yup.string()
      .required("Full name is required")
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name must not exceed 100 characters"),
    Designation: Yup.string().max(100, "Designation must not exceed 100 characters"),
    Relationship: Yup.string().max(50, "Relationship must not exceed 50 characters"),
    ContactNumber: Yup.string()
      .required("Contact number is required")
      .matches(/^\d{10}$/, "Contact number must be exactly 10 digits"),
    Email: Yup.string()
      .email("Please enter a valid email address")
      .max(100, "Email must not exceed 100 characters"),
  });

  const employmentInfoSchema = Yup.object().shape({
    EntryId: Yup.string(),
    Employer: Yup.string()
      .required("Employer name is required")
      .min(2, "Employer name must be at least 2 characters")
      .max(100, "Employer name must not exceed 100 characters"),
    Position: Yup.string()
      .required("Position is required")
      .min(2, "Position must be at least 2 characters")
      .max(100, "Position must not exceed 100 characters"),
    StartDate: Yup.date()
      .required("Start date is required")
      .max(new Date(), "Start date cannot be in the future"),
    IsCurrentEmployer: Yup.boolean(),
    EndDate: Yup.date().when("IsCurrentEmployer", {
      is: false,
      then: (schema) =>
        schema
          .required("End date is required")
          .max(new Date(), "End date cannot be in the future")
          .test(
            "is-after-start",
            "End date must be after start date",
            function (value) {
              const { StartDate } = this.parent;
              if (!StartDate || !value) return true;
              return new Date(value) >= new Date(StartDate);
            }
          ),
      otherwise: (schema) => schema.nullable().notRequired(),
    }),
    Reference1: referenceSchema,
    Reference2: referenceSchema,  
  });

  const fieldSchema = Yup.object().shape({
    WasPreviouslyEmployed: Yup.boolean().required(
      "Please specify if you were previously employed"
    ),
    LastEmployer: Yup.object().when("WasPreviouslyEmployed", {
      is: true,
      then: () => employmentInfoSchema,
      otherwise: () => Yup.object().notRequired(),
    }),
    Documents: Yup.mixed().when("WasPreviouslyEmployed", {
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
 * Get initial values for LastEmploymentDetails component
 * @returns {Object} Initial values for LastEmploymentDetails form
 */
LastEmploymentDetails.getInitialValues = () => {
  return {
    WasPreviouslyEmployed: false,
    LastEmployer: {
      EntryId: "",
      Employer: "",
      Position: "",
      StartDate: "",
      IsCurrentEmployer: false,
      EndDate: "",
      Reference1: {
        FullName: "",
        Designation: "",
        Relationship: "",
        ContactNumber: "",
        Email: "",
      },
      Reference2: {
        FullName: "",
        Designation: "",
        Relationship: "",
        ContactNumber: "",
        Email: "",
      },
    },
    Documents: [],
  };
};



export default LastEmploymentDetails;
