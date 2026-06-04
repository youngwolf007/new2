import React, { useEffect } from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, FieldArray, useFormikContext } from "formik";
import { maritalStatuses, relationships } from "../../../utils/Constant";
import { Trash, PlusCircle } from "react-bootstrap-icons";

const FamilyDetails = ({ readOnly, formConfig }) => {
  const { values, setFieldValue, setFieldTouched, validateForm } = useFormikContext();

  // Filter out Father, Mother, and Spouse from relationship options as they are auto-added
  const relationshipOptions = relationships
    //.filter(item => !["Father", "Mother", "Spouse"].includes(item.id))
    .map((item) => ({
      label: item.title,
      value: item.id,
    }));

  // Check if married to show spouse fields and marriage date
  const isMarried = values?.MaritalStatus === "Married";

  // Initialize family members with Father and Mother if not present
  useEffect(() => {
    //if(!!readOnly)return;
    if (!values.FamilyMembers || values.FamilyMembers.length === 0) {
      setFieldValue("FamilyMembers", [
        { Relation: "Father", Name: "", isRequired: true },
        { Relation: "Mother", Name: "", isRequired: true },
      ]);
    }
  }, [setFieldValue, values.FamilyMembers]);

  // Add or remove Spouse based on marital status
  useEffect(() => {
    if(!!readOnly)return;
    if (values.FamilyMembers && Array.isArray(values.FamilyMembers)) {
      const hasSpouse = values.FamilyMembers.some(
        (member) => member.Relation === "Spouse"
      );

      if (isMarried && !hasSpouse) {
        // Add spouse after Father and Mother
        const updatedMembers = [...values.FamilyMembers];
        const insertIndex = updatedMembers.findIndex(
          (m) => m.Relation === "Mother"
        );
        updatedMembers.splice(insertIndex + 1, 0, {
          Relation: "Spouse",
          Name: "",
          isRequired: true,
        });
        setFieldValue("FamilyMembers", updatedMembers);
      } else if (!isMarried && hasSpouse) {
        // Remove spouse and clear marriage date
        const updatedMembers = values.FamilyMembers.filter(
          (member) => member.Relation !== "Spouse"
        );
        
        // 1. Update values without triggering validation immediately
        setFieldValue("FamilyMembers", updatedMembers, false);
        setFieldValue("MarriageDate", null, false); // Use null for optional date field
        
        // 2. Clear touched state for the removed/cleared fields
        setFieldTouched("MarriageDate", false, false);
        setFieldTouched("FamilyMembers", false, false);
        
        // 3. Force a full, clean validation run on the new, correct state
        validateForm();
      }
    }
  }, [isMarried, values.FamilyMembers, setFieldValue, setFieldTouched, validateForm]);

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
        {/* Marital Status and Marriage Date */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label className="form-label fw-semibold mb-0">Marital Status</label>
            </div>
            <div className="col-12 col-md-4">
              <div className="text-dark py-1">
                {values.MaritalStatus || '-'}
              </div>
            </div>
            {isMarried && (
              <>
                <div className="col-12 col-md-2">
                  <label className="form-label fw-semibold mb-0">
                    Marriage Date <span className="text-muted small">(dd/mm/yy)</span>
                  </label>
                </div>
                <div className="col-12 col-md-4">
                  <div className="text-dark py-1">
                    {formatDate(values.MarriageDate)}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Family Members */}
        <div className="mb-3">
          <h6 className="fw-semibold mb-3">Family Members</h6>
          {values.FamilyMembers && values.FamilyMembers.map((member, index) => {
            const isRequired = member.Relation === "Father" || member.Relation === "Mother" || member.Relation === "Spouse";
            return (
              <div key={index} className="mb-3">
                <div className="row align-items-center">
                  <div className="col-12 col-md-2">
                    <label className="form-label fw-semibold mb-0">
                      Relation {isRequired && <span className="text-danger">*</span>}
                    </label>
                  </div>
                  <div className="col-12 col-md-3">
                    <div className="text-dark py-1">
                      {relationshipOptions.find(opt => opt.value === member.Relation)?.label || member.Relation || '-'}
                    </div>
                  </div>
                  <div className="col-12 col-md-2">
                    <label className="form-label fw-semibold mb-0">
                      Name {isRequired && <span className="text-danger">*</span>}{" "}
                      <span className="text-muted small">(as per Aadhar)</span>
                    </label>
                  </div>
                  <div className="col-12 col-md-4">
                    <div className="text-dark py-1">
                      {member.Name || '-'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* Marital Status and Marriage Date */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label className="form-label fw-semibold mb-0">
              Marital Status
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="MaritalStatus">
              {({ field, form }) => (
                <div className="d-flex gap-3">
                    <div className="form-check">
                      <input
                        type="radio"
                        id="maritalStatusSingle"
                        {...field}
                        className="form-check-input"
                        value="Single"
                        checked={field.value === "Single"}
                        onChange={(e) => form.setFieldValue(field.name, e.target.value)}
                      />
                      <label htmlFor="maritalStatusSingle" className="form-check-label">
                        Single
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        id="maritalStatusMarried"
                        {...field}
                        className="form-check-input"
                        value="Married"
                        checked={field.value === "Married"}
                        onChange={(e) => form.setFieldValue(field.name, e.target.value)}
                      />
                      <label htmlFor="maritalStatusMarried" className="form-check-label">
                        Married
                      </label>
                    </div>
                  </div>
              )}
            </FastField>
          </div>
          {/* Marriage Date - Conditional */}
          {isMarried && (
            <>
              <div className="col-12 col-md-2">
                <label htmlFor="marriageDate" className="form-label fw-semibold mb-0">
                  Marriage Date <span className="text-muted small">(dd/mm/yy)</span>
                </label>
              </div>
              <div className="col-12 col-md-4">
                <FastField name="MarriageDate">
                  {({ field, meta }) => (
                    <input
                      type="date"
                      id="marriageDate"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      value={field.value ? new Date(field.value).toISOString().split('T')[0] : ""}
                    />
                  )}
                </FastField>
              </div>
            </>
          )}
        </div>
        <div className="row">
          <div className="col-12 col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="MaritalStatus"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          {isMarried && (
            <>
              <div className="d-none d-md-block col-md-2"></div>
              <div className="col-12 col-md-4">
                <ErrorMessage
                  name="MarriageDate"
                  component="div"
                  className="text-danger small mt-1"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Family Members Section */}
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <label className="form-label fw-semibold mb-0">
            Family Members
          </label>
          {!readOnly && (
            <FieldArray name="FamilyMembers">
              {({ push }) => (
                <button
                  type="button"
                  onClick={() =>
                    push({
                      Relation: "",
                      Name: "",
                    })
                  }
                  className="btn btn-dark btn-sm"
                >
                  <PlusCircle className="me-1" size={14} />
                  Add Member
                </button>
              )}
            </FieldArray>
          )}
        </div>

        <FieldArray name="FamilyMembers">
          {({ remove, form }) => (
            <div>
              {values.FamilyMembers &&
                values.FamilyMembers.length > 0 &&
                values.FamilyMembers.map((member, index) => {
                  const isSpouse = member.Relation === "Spouse";
                  const isParent = ["Father", "Mother"].includes(member.Relation);
                  const isRequired = member.isRequired || isParent || (isMarried && isSpouse) || false;
                  return (
                    <div
                      key={index}
                      className="border rounded mb-2 p-3"
                      style={{
                        backgroundColor: isRequired ? "#fff3cd" : "#f8f9fa",
                      }}
                    >
                      <div className="row align-items-center">
                        <div className="col-12 col-md-2">
                          <label
                            htmlFor={`FamilyMembers.${index}.Relation`}
                            className="form-label fw-semibold mb-0"
                          >
                            Relation {isRequired && <span className="text-danger">*</span>}
                          </label>
                        </div>
                        <div className="col-12 col-md-3">
                          <FastField name={`FamilyMembers.${index}.Relation`}>
                            {({ field, meta }) => (
                              <select
                                id={`FamilyMembers.${index}.Relation`}
                                {...field}
                                className={`form-select form-select-sm ${
                                  meta.touched && meta.error ? "is-invalid" : ""
                                }`}
                                disabled={isRequired}
                                value={field.value || ""}
                              >
                                <option value="">Select Relation</option>
                                {relationshipOptions
                                .map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            )}
                          </FastField>
                        </div>
                        <div className="col-12 col-md-2">
                          <label
                            htmlFor={`FamilyMembers.${index}.Name`}
                            className="form-label fw-semibold mb-0"
                          >
                            Name {isRequired && <span className="text-danger">*</span>}{" "}
                            <span className="text-muted small">(as per Aadhar)</span>
                          </label>
                        </div>
                        <div className="col-12 col-md-4">
                          <FastField name={`FamilyMembers.${index}.Name`}>
                            {({ field, meta }) => (
                              <input
                                type="text"
                                id={`FamilyMembers.${index}.Name`}
                                {...field}
                                className={`form-control form-control-sm ${
                                  meta.touched && meta.error ? "is-invalid" : ""
                                }`}
                                placeholder="Enter name as per Aadhar"
                                value={field.value || ""}
                              />
                            )}
                          </FastField>
                        </div>
                        <div className="col-12 col-md-1 text-end">
                          {!isRequired && (
                            <button
                              type="button"
                              onClick={() => remove(index)}
                              className="btn btn-sm btn-outline-danger"
                              style={{ padding: "0.25rem 0.5rem" }}
                            >
                              <Trash size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="row">
                        <div className="d-none d-md-block col-md-2"></div>
                        <div className="col-12 col-md-3">
                          <ErrorMessage
                            name={`FamilyMembers.${index}.Relation`}
                            component="div"
                            className="text-danger small mt-1"
                          />
                        </div>
                        <div className="d-none d-md-block col-md-2"></div>
                        <div className="col-12 col-md-4">
                          <ErrorMessage
                            name={`FamilyMembers.${index}.Name`}
                            component="div"
                            className="text-danger small mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </FieldArray>
      </div>
    </div>
  );
};

/**
 * Dynamic Validation Schema for FamilyDetails
 */
FamilyDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    MaritalStatus: Yup.string().required("Marital status is required"),
    MarriageDate: Yup.date().nullable().when("MaritalStatus", {
      is: "Married",
      then: (schema) =>
        schema
          .required("Marriage date is required")
          .max(new Date(), "Marriage date cannot be in the future"),
      otherwise: (schema) => schema.notRequired(),
    }),
    FamilyMembers: Yup.array()
      .of(
        Yup.object().shape({
          Relation: Yup.string().required("Relation is required"),
          Name: Yup.string()
            .required("Name is required")
            .min(2, "Name must be at least 2 characters")
            .max(100, "Name must not exceed 100 characters")
            .matches(
              /^[a-zA-Z\s.]+$/,
              "Name can only contain letters, spaces, and dots"
            ),
        })
      )
      .test(
        "has-father",
        "Father is required in family members",
        function (value) {
          return value && value.some((member) => member.Relation === "Father");
        }
      )
      .test(
        "has-mother",
        "Mother is required in family members",
        function (value) {
          return value && value.some((member) => member.Relation === "Mother");
        }
      )
      .test(
        "has-spouse-if-married",
        "Spouse is required when marital status is Married",
        function (value) {
          const maritalStatus = this.parent.MaritalStatus;
          if (maritalStatus === "Married") {
            return value && value.some((member) => member.Relation === "Spouse");
          }
          return true;
        }
      ),
  });

  return fieldSchema;
};

/**
 * Get initial values for FamilyDetails component
 * @returns {Object} Initial values for FamilyDetails form
 */
FamilyDetails.getInitialValues = () => {
  return {
    MaritalStatus: "",
    MarriageDate: null, // Use null for optional date field
    FamilyMembers: [
      { Relation: "Father", Name: "", isRequired: true },
      { Relation: "Mother", Name: "", isRequired: true },
    ],
  };
};

export default FamilyDetails;
