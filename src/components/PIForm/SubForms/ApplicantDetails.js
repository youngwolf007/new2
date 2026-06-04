import React from "react";
import * as Yup from "yup";
import { fileUploadSchema } from "../../../utils/schemaBuilder";
import FileUploadField from "../FileUploader";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import {
  nationalities,
  genders,
  religions,
  bloodGroups,
} from "../../../utils/Constant";

// Dropdown options
const placesOfBirth = [
  { label: "Mumbai", value: "Mumbai" },
  { label: "Delhi", value: "Delhi" },
  { label: "Bangalore", value: "Bangalore" },
  { label: "Chennai", value: "Chennai" },
  { label: "Kolkata", value: "Kolkata" },
  { label: "Hyderabad", value: "Hyderabad" },
  { label: "Pune", value: "Pune" },
  { label: "Ahmedabad", value: "Ahmedabad" },
  { label: "Jaipur", value: "Jaipur" },
  { label: "Lucknow", value: "Lucknow" },
  { label: "Other", value: "Other" },
];

const ApplicantDetails = ({
  readOnly,
  formConfig,
  onFileDownload,
  onFileView,
}) => {
  const { values } = useFormikContext();

  // Convert constants to dropdown format
  const genderOptions = genders.map((item) => ({
    label: item.title,
    value: item.id,
  }));

  const religionOptions = religions.map((item) => ({
    label: item.title,
    value: item.id,
  }));

  const bloodGroupOptions = bloodGroups.map((item) => ({
    label: item.title,
    value: item.id,
  }));

  const nationalityOptions = nationalities.map((nat) => ({
    label: nat.title,
    value: nat.id,
  }));

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    // Keep only date part
    const onlyDate = dateStr.split("T")[0];  // "1984-10-27"
    const [yyyy, mm, dd] = onlyDate.split("-");
    return `${dd}/${mm}/${yyyy}`;
};
  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        {/* Full Name and Gender */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">
                Full Name <span className="text-muted small">(as per Aadhars)</span>
              </label>
              <div className="text-dark py-1">
                {values.FullName || '-'}
              </div>
            </div>
            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Gender</label>
              <div className="text-dark py-1">
                {genderOptions.find(opt => opt.value === values.Gender)?.label || values.Gender || '-'}
              </div>
            </div>

            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">
                Date of Birth <span className="text-muted small">(dd/mm/yy)</span>
              </label>
              <div className="text-dark py-1">
                {formatDate(values.Dob)}
              </div>
              
            </div>
            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Place of Birth</label>
              <div className="text-dark py-1">
                {values.PlaceOfBirth || '-'}
              </div>
            </div>

            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Religion</label>
              <div className="text-dark py-1">
                {religionOptions.find(opt => opt.value === values.Religion)?.label || values.Religion || '-'}
              </div>
            </div>
            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Nationality</label>
              <div className="text-dark py-1">
                {nationalityOptions.find(opt => opt.value === values.Nationality)?.label || values.Nationality || '-'}
              </div>
            </div>

            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Blood Group</label>
              <div className="text-dark py-1">
                {bloodGroupOptions.find(opt => opt.value === values.BloodGroup)?.label || values.BloodGroup || '-'}
              </div>
            </div>
            <div className="col-12 col-md-3 pb-3">
              <label className="form-label fw-semibold mb-0">Hobbies</label>
              <div className="text-dark py-1">
                {values.Hobbies || '-'}
              </div>
            </div>
          </div>
        </div>

        {/* Photo Upload */}
        <FileUploadField
          id="Photo"
          name="Documents"
          label="Upload Photo"
          readOnly={readOnly}
          onFileDownload={onFileDownload}
          onFileView={onFileView}
          maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 2000}
          maxDocCount={1}
          allowedDocTypes={formConfig?.allowedDocTypes ?? ".jpg,.jpeg,.png"}
          existingFilesLabel="Photo"
        />
      </div>
    );
  }

  // Editable mode JSX
  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {/* Full Name and Gender in same row */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label htmlFor="FullName" className="form-label fw-semibold mb-0">
              Full Name <span className="text-muted small">(as per Aadhar)<span className="text-danger">*</span></span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="FullName">
              {({ field, meta }) => (
                <input
                  type="text"
                  id="FullName"
                  {...field}
                  className={`form-control form-control-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  placeholder="Enter full name"
                  value={field.value || ""}
                />
              )}
            </FastField>
          </div>
          <div className="col-12 col-md-2">
            <label htmlFor="Gender" className="form-label fw-semibold mb-0">
              Gender<span className="text-danger">*</span>
            </label>
           
          </div>
          <div className="col-12 col-md-4">
            <FastField name="Gender">
              {({ field, meta }) => (
                <select
                  id="Gender"
                  {...field}
                  className={`form-select form-select-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  value={field.value || ""}
                >
                  <option value="">Select Gender</option>
                  {genderOptions.map((option) => (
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
              name="FullName"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="Gender"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>
      </div>

      {/* Date of Birth and Place of Birth in same row */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label htmlFor="Dob" className="form-label fw-semibold mb-0">
              Date of Birth<span className="text-muted small">(dd/mm/yy)</span><span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="Dob">
              {({ field, meta }) => (
                <input
                  type="date"
                  id="Dob"
                  {...field}
                  className={`form-control form-control-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  value={(field.value || "").split("T")[0]}
                />
              )}
            </FastField>
          </div>
          <div className="col-12 col-md-2">
            <label htmlFor="PlaceOfBirth" className="form-label fw-semibold mb-0">
              Place of Birth<span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="PlaceOfBirth">
              {({ field, meta }) => (
                <input
                  type="text"
                  id="PlaceOfBirth"
                  {...field}
                  className={`form-control form-control-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  placeholder="Enter place of birth"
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
              name="Dob"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="PlaceOfBirth"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>
      </div>

      {/* Religion and Nationality in same row */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label htmlFor="Religion" className="form-label fw-semibold mb-0">
              Religion <span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="Religion">
              {({ field, meta }) => (
                <select
                  id="Religion"
                  {...field}
                  className={`form-select form-select-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  value={field.value || ""}
                >
                  <option value="">Select Religion</option>
                  {religionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </FastField>
          </div>
          <div className="col-12 col-md-2">
            <label htmlFor="Nationality" className="form-label fw-semibold mb-0">
              Nationality <span className="text-muted small">(as per Passport)</span><span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="Nationality">
              {({ field, meta }) => (
                <select
                  id="Nationality"
                  {...field}
                  className={`form-select form-select-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  value={field.value || ""}
                >
                  <option value="">Select Nationality</option>
                  {nationalityOptions.map((option) => (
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
              name="Religion"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="Nationality"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>
      </div>

      {/* Blood Group and Hobbies / Interests in same row */}
      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-2">
            <label htmlFor="BloodGroup" className="form-label fw-semibold mb-0">
              Blood Group<span className="text-danger">*</span>
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="BloodGroup">
              {({ field, meta }) => (
                <select
                  id="BloodGroup"
                  {...field}
                  className={`form-select form-select-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  value={field.value || ""}
                >
                  <option value="">Select Blood Group</option>
                  {bloodGroupOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </FastField>
          </div>
          <div className="col-12 col-md-2">
            <label htmlFor="Hobbies" className="form-label fw-semibold mb-0">
              Hobbies / Interests
            </label>
          </div>
          <div className="col-12 col-md-4">
            <FastField name="Hobbies">
              {({ field, meta }) => (
                <input
                  type="text"
                  id="Hobbies"
                  {...field}
                  className={`form-control form-control-sm ${meta.touched && meta.error ? "is-invalid" : ""
                    }`}
                  placeholder="Enter Hobbies"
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
              name="BloodGroup"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          <div className="d-none d-md-block col-md-2"></div>
          <div className="col-12 col-md-4">
            <ErrorMessage
              name="Hobbies"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>
      </div>

      {/* Photo Upload */}
      <FileUploadField
        id="Photo"
        name="Documents"
        label={<span>Upload Photo<span className="text-danger">*</span></span>}
        readOnly={readOnly}
        onFileDownload={onFileDownload}
        onFileView={onFileView}
        maxDocSizeInKB={formConfig?.maxDocSizeInKB ?? 2000}
        maxDocCount={formConfig?.maxDocCount ?? 1}
        allowedDocTypes={formConfig?.allowedDocTypes ?? ".jpg,.jpeg,.png"}
        existingFilesLabel="Photo"
      />
    </div>
  );
};

/**
 * Dynamic Validation Schema for ApplicantDetails
 */
ApplicantDetails.getFieldSchema = (formConfig) => {
  const fieldSchema = Yup.object().shape({
    FullName: Yup.string()
      .required("Full name is required")
      .min(2, "Full name must be at least 2 characters")
      .max(100, "Full name must not exceed 100 characters")
      .matches(
        /^[a-zA-Z\s.]+$/,
        "Full name can only contain letters, spaces, and dots"
      ),
    Gender: Yup.string()
      .required("Gender is required")
      .oneOf(
        genders.map((g) => g.id),
        "Please select a valid Gender"
      ),
    Dob: Yup.date()
      .required("Date of birth is required")
      .max(new Date(), "Date of birth cannot be in the future")
      .min(new Date('1950-01-01'),"Date of birth should be after 1950")
      .test(
        "age",
        "Applicant must be at least 18 years old",
        function (value) {
          if (!value) return false;
          const today = new Date();
          const birthDate = new Date(value);
          const age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < birthDate.getDate())
          ) {
            return age - 1 >= 18;
          }
          return age >= 18;
        }
      ),
    PlaceOfBirth: Yup.string().required("Place of birth is required")
      .min(2, "Place of birth must be at least 2 characters")
      .max(100, "Place of birth must not exceed 100 characters")
      .matches(
        /^[a-zA-Z\s]+$/,
        "Place of birth can only contain letters and spaces"
      ),
    Religion: Yup.string()
      .required("Religion is required")
      .oneOf(
        religions.map((r) => r.id),
        "Please select a valid Religion"
      ),
    Nationality: Yup.string().required("Nationality is required"),
    BloodGroup: Yup.string()
      .required("Blood group is required")
      .oneOf(
        bloodGroups.map((bg) => bg.id),
        "Please select a valid blood group"
      ),
    Hobbies: Yup.string()
      .max(200, "Hobbies must not exceed 200 characters")
      .matches(
        /^[a-zA-Z0-9\s\-',.]+$/,
        "Hobbies can only contain letters, numbers, spaces, hyphens, apostrophes, commas, and periods"
      ),
    Documents: fileUploadSchema({
      isRequired: true,
      maxFileSizeInKB: formConfig?.maxDocSizeInKB ?? 2 * 1024,
      maxCount: formConfig?.maxDocCount ?? 1,
      allowedFileTypes: formConfig?.allowedDocTypes ?? ".jpg,.jpeg,.png",
    }),
  });

  return fieldSchema;
};

/**
 * Get initial values for ApplicantDetails component
 * @returns {Object} Initial values for ApplicantDetails form
 */
ApplicantDetails.getInitialValues = () => {
  return {
    FullName: "",
    Gender: "",
    Dob: "",
    PlaceOfBirth: "",
    Religion: "",
    Nationality: "",
    BloodGroup: "",
    Hobbies: "",
    Documents: [],
  };
};

export default ApplicantDetails;
