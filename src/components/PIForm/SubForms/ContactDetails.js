import React from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { emergencyRelationships } from "../../../utils/Constant";
import { TelephoneFill, EnvelopeFill, ExclamationTriangleFill } from "react-bootstrap-icons";

const ContactDetails = ({ readOnly, formConfig }) => {
  const { values } = useFormikContext();

  // Convert emergency relationships to dropdown format
  const emergencyRelationshipOptions = emergencyRelationships.map((item) => ({
    label: item.title,
    value: item.id,
  }));

  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        {/* Personal Contact Information Section */}
        <div className="mb-4">
          <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
            <TelephoneFill className="me-2" size={20} style={{ color: "#0d6efd" }} />
            Personal Contact Information
          </h6>

          {/* Mobile # and Home Phone */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Mobile #</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.MobileNumber || '-'}
                </div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Home Phone</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.HomePhone || '-'}
                </div>
              </div>
            </div>
          </div>

          {/* Email Address */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">
                  <EnvelopeFill className="me-1" size={14} />
                  Email Address
                </label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.EmailAddress || '-'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderBottom: "2px solid #dee2e6", margin: "20px 0" }}></div>

        {/* Emergency Contact Section */}
        <div className="mb-3">
          <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
            <ExclamationTriangleFill className="me-2" size={20} style={{ color: "#dc3545" }} />
            In Case of Emergency, With Whom We Can Contact
          </h6>

          {/* Contact Name and Contact Relationship */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Contact Name</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.EmergencyContactName || '-'}
                </div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Contact Relationship</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {emergencyRelationshipOptions.find(opt => opt.value === values.EmergencyContactRelationship)?.label || values.EmergencyContactRelationship || '-'}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Mobile # */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Contact Mobile #</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {values.EmergencyContactMobile || '-'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* Personal Contact Information Section */}
      <div className="mb-4">
        <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <TelephoneFill className="me-2" size={20} style={{ color: "#0d6efd" }} />
          Personal Contact Information
        </h6>

        {/* Mobile # and Home Phone */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="MobileNumber" className="form-label fw-semibold mb-0">
                Mobile # <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="MobileNumber">
                {({ field, meta }) => (
                  <input
                    type="tel"
                    id="MobileNumber"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter mobile number"
                    maxLength={10}
                    value={field.value || ""}
                  />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="HomePhone" className="form-label fw-semibold mb-0">
                Home Phone
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="HomePhone">
                {({ field, meta }) => (
                  <input
                    type="tel"
                    id="HomePhone"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter home phone number"
                    maxLength={15}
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
                name="MobileNumber"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="HomePhone"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Email Address */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="EmailAddress" className="form-label fw-semibold mb-0">
                <EnvelopeFill className="me-1" size={14} />
                Email Address <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="EmailAddress">
                {({ field, meta }) => (
                  <input
                    type="email"
                    id="EmailAddress"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter email address"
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
                name="EmailAddress"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div
        style={{
          borderBottom: "2px solid #dee2e6",
          margin: "20px 0",
        }}
      ></div>

      {/* Emergency Contact Section */}
      <div className="mb-3">
        <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <ExclamationTriangleFill className="me-2" size={20} style={{ color: "#dc3545" }} />
          In Case of Emergency, With Whom We Can Contact
        </h6>

        {/* Contact Name and Contact Relationship */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="EmergencyContactName" className="form-label fw-semibold mb-0">
                Contact Name <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="EmergencyContactName">
                {({ field, meta }) => (
                  <input
                    type="text"
                    id="EmergencyContactName"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter contact name"
                    value={field.value || ""}
                  />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="EmergencyContactRelationship" className="form-label fw-semibold mb-0">
                Contact Relationship <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="EmergencyContactRelationship">
                {({ field, meta }) => (
                  <select
                    id="EmergencyContactRelationship"
                    {...field}
                    className={`form-select form-select-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    value={field.value || ""}
                  >
                    <option value="">Select Relationship</option>
                    {emergencyRelationshipOptions.map((option) => (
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
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="EmergencyContactName"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="EmergencyContactRelationship"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Contact Mobile # */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="EmergencyContactMobile" className="form-label fw-semibold mb-0">
                Contact Mobile #<span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="EmergencyContactMobile">
                {({ field, meta }) => (
                  <input
                    type="tel"
                    id="EmergencyContactMobile"
                    {...field}
                    className={`form-control form-control-sm ${
                      meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter contact mobile number"
                    maxLength={10}
                    value={field.value || ""}
                  />
                )}
              </FastField>
              <ErrorMessage
                name="EmergencyContactMobile"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Dynamic Validation Schema for ContactDetails
 */
ContactDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    // Personal Contact Information
    MobileNumber: Yup.string()
      .required("Mobile number is required")
      .matches(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
    HomePhone: Yup.string()
      .matches(/^\d{10,15}$/, "Home phone must be between 10 to 15 digits")
      .nullable(),
    EmailAddress: Yup.string()
      .required("Email address is required")
      .email("Please enter a valid email address")
      .max(100, "Email address must not exceed 100 characters"),

    // Emergency Contact
    EmergencyContactName: Yup.string()
      .required("Emergency contact name is required")
      .min(2, "Contact name must be at least 2 characters")
      .max(100, "Contact name must not exceed 100 characters")
      .matches(
        /^[a-zA-Z\s.]+$/,
        "Contact name can only contain letters, spaces, and dots"
      ),
    EmergencyContactRelationship: Yup.string().required(
      "Emergency contact relationship is required"
    ),
    EmergencyContactMobile: Yup.string()
      .required("Emergency contact mobile number is required")
      .matches(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
  });

  return fieldSchema;
};

/**
 * Get initial values for ContactDetails component
 * @returns {Object} Initial values for ContactDetails form
 */
ContactDetails.getInitialValues = () => {
  return {
    // Personal Contact Information
    MobileNumber: "",
    HomePhone: "",
    EmailAddress: "",

    // Emergency Contact
    EmergencyContactName: "",
    EmergencyContactRelationship: "",
    EmergencyContactMobile: "",
  };
};

export default ContactDetails;
