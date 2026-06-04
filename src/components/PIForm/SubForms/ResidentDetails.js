import React, { useEffect } from "react";
import * as Yup from "yup";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { months } from "../../../utils/Constant";
import { HouseFill, House } from "react-bootstrap-icons";

// Generate year options (current year to 100 years back)
const currentYear = new Date().getFullYear();
const years = Array.from({ length: 100 }, (_, i) => {
  const year = currentYear - i;
  return { label: year.toString(), value: year.toString() };
});

const ResidentDetails = ({ readOnly, formConfig }) => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext();
  const [isSameAsPresent, setIsSameAsPresent] = React.useState(false);

  // Convert months to dropdown format
  const monthOptions = months.map((month) => ({
    label: month.title,
    value: month.id,
  }));
  const monthNames = [
    "",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ]

  // Helper function for clearing permanent address
  const clearPermanentAddress = React.useCallback(() => {
    setFieldValue("PermanentAddress.FlatNo", "", false);
    setFieldValue("PermanentAddress.AddressLine1", "", false);
    setFieldValue("PermanentAddress.AddressLine2", "", false);
    setFieldValue("PermanentAddress.Landmark", "", false);
    setFieldValue("PermanentAddress.City", "", false);
    setFieldValue("PermanentAddress.State", "", false);
    setFieldValue("PermanentAddress.PinCode", "", false);
    setFieldValue("PermanentAddress.Country", "", false);
    setFieldValue("PermanentAddress.ResidingSinceMonth", "", false);
    setFieldValue("PermanentAddress.ResidingSinceYear", "", false);
    
    // Clear touched state for all permanent address fields
    setFieldTouched("PermanentAddress.FlatNo", false, false);
    setFieldTouched("PermanentAddress.AddressLine1", false, false);
    setFieldTouched("PermanentAddress.AddressLine2", false, false);
    setFieldTouched("PermanentAddress.Landmark", false, false);
    setFieldTouched("PermanentAddress.City", false, false);
    setFieldTouched("PermanentAddress.State", false, false);
    setFieldTouched("PermanentAddress.PinCode", false, false);
    setFieldTouched("PermanentAddress.Country", false, false);
    setFieldTouched("PermanentAddress.ResidingSinceMonth", false, false);
    setFieldTouched("PermanentAddress.ResidingSinceYear", false, false);
  }, [setFieldValue, setFieldTouched]);

  // Copy present address to permanent address when checkbox is checked
  // And CLEAR permanent address when checkbox is unchecked
  useEffect(() => {
    if(!!readOnly)return;
    if (isSameAsPresent && values.PresentAddress) {
      // Copy fields without triggering validation
      const presentAddress = values.PresentAddress;
      setFieldValue("PermanentAddress.FlatNo", presentAddress.FlatNo || "", false);
      setFieldValue("PermanentAddress.AddressLine1", presentAddress.AddressLine1 || "", false);
      setFieldValue("PermanentAddress.AddressLine2", presentAddress.AddressLine2 || "", false);
      setFieldValue("PermanentAddress.Landmark", presentAddress.Landmark || "", false);
      setFieldValue("PermanentAddress.City", presentAddress.City || "", false);
      setFieldValue("PermanentAddress.State", presentAddress.State || "", false);
      setFieldValue("PermanentAddress.PinCode", presentAddress.PinCode || "", false);
      setFieldValue("PermanentAddress.Country", presentAddress.Country || "", false);
      setFieldValue("PermanentAddress.ResidingSinceMonth",presentAddress.ResidingSinceMonth ? parseInt(presentAddress.ResidingSinceMonth, 10) : "", false);
      setFieldValue("PermanentAddress.ResidingSinceYear", presentAddress.ResidingSinceYear ? parseInt(presentAddress.ResidingSinceYear, 10) : "", false);
      
      // Clear touched state for permanent address fields (they're auto-filled, not manually entered)
      setFieldTouched("PermanentAddress.FlatNo", false, false);
      setFieldTouched("PermanentAddress.AddressLine1", false, false);
      setFieldTouched("PermanentAddress.AddressLine2", false, false);
      setFieldTouched("PermanentAddress.Landmark", false, false);
      setFieldTouched("PermanentAddress.City", false, false);
      setFieldTouched("PermanentAddress.State", false, false);
      setFieldTouched("PermanentAddress.PinCode", false, false);
      setFieldTouched("PermanentAddress.Country", false, false);
      setFieldTouched("PermanentAddress.ResidingSinceMonth", false, false);
      setFieldTouched("PermanentAddress.ResidingSinceYear", false, false);
    } 
    // else if (!isSameAsPresent) {
    //   // Clear fields when unchecked
    //   clearPermanentAddress();
    // }
  }, [isSameAsPresent, values.PresentAddress, setFieldValue, setFieldTouched, clearPermanentAddress]);

  // Read-only mode JSX
  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        {/* Present Address Section */}
        <div className="mb-4">
          <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
            <HouseFill className="me-2" size={20} style={{ color: "#0d6efd" }} />
            Present Address
          </h6>

          {/* Flat No and Address Line 1 */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Flat No. / House No.</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.FlatNo || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Address Line 1</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.AddressLine1 || '-'}</div>
              </div>
            </div>
          </div>

          {/* Address Line 2 and Nearest Landmark */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Address Line 2</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.AddressLine2 || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Nearest Landmark</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.Landmark || '-'}</div>
              </div>
            </div>
          </div>

          {/* City and State */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">City</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.City || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">State</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.State || '-'}</div>
              </div>
            </div>
          </div>

          {/* PinCode and Country */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">PinCode</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.PinCode || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Country</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PresentAddress?.Country || '-'}</div>
              </div>
            </div>
          </div>

          {/* Residing Since */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Residing Since</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  { monthOptions.find(opt => opt.label === values.PresentAddress?.ResidingSinceMonth)?.label || monthNames[values.PresentAddress?.ResidingSinceMonth] || '-'}
                 
                  <span className="ms-2">
                  {years.find(opt => opt.value === values.PresentAddress?.ResidingSinceYear)?.label || values.PresentAddress?.ResidingSinceYear || '-'}
                </span>
                  </div>
              </div>
             
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderBottom: "2px solid #dee2e6", margin: "20px 0" }}></div>

        {/* Permanent Address Section */}
        <div className="mb-3">
          <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
            <House className="me-2" size={20} style={{ color: "#198754" }} />
            Permanent Address
          </h6>

          {/* Flat No and Address Line 1 */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Flat No. / House No.</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.FlatNo || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Address Line 1</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.AddressLine1 || '-'}</div>
              </div>
            </div>
          </div>

          {/* Address Line 2 and Nearest Landmark */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Address Line 2</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.AddressLine2 || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Nearest Landmark</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.Landmark || '-'}</div>
              </div>
            </div>
          </div>

          {/* City and State */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">City</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.City || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">State</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.State || '-'}</div>
              </div>
            </div>
          </div>

          {/* PinCode and Country */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">PinCode</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.PinCode || '-'}</div>
              </div>
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Country</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">{values.PermanentAddress?.Country || '-'}</div>
              </div>
            </div>
          </div>

          {/* Residing Since */}
          <div className="mb-3">
            <div className="row align-items-center">
              <div className="col-12 col-md-2">
                <label className="form-label fw-semibold mb-0">Residing Since</label>
              </div>
              <div className="col-12 col-md-4">
                <div className="text-dark py-1">
                  {monthOptions.find(opt => opt.value === values.PermanentAddress?.ResidingSinceMonth)?.label || monthNames[values.PermanentAddress?.ResidingSinceMonth] || '-'}
                  <span className="ms-2">
                      {years.find(opt => opt.value === values.PermanentAddress?.ResidingSinceYear)?.label || values.PermanentAddress?.ResidingSinceYear || '-'}
                  </span>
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
      {/* Present Address Section */}
      <div className="mb-4">
        <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <HouseFill className="me-2" size={20} style={{ color: "#0d6efd" }} />
          Present Address
        </h6>

        {/* Flat No and Address Line 1 */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="presentFlatNo" className="form-label fw-semibold mb-0">
                Flat No. / House No. <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.FlatNo">
                {({ field, meta}) => (
                  <input
                      type="text"
                      id="presentFlatNo"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter flat/house number"
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="presentAddressLine1" className="form-label fw-semibold mb-0">
                Address Line 1 <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.AddressLine1">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentAddressLine1"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter address line 1"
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
                name="PresentAddress.FlatNo"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PresentAddress.AddressLine1"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Address Line 2 and Nearest Landmark */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="presentAddressLine2" className="form-label fw-semibold mb-0">
                Address Line 2
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.AddressLine2">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentAddressLine2"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter address line 2"
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="presentLandmark" className="form-label fw-semibold mb-0">
                Nearest Landmark
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.Landmark">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentLandmark"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter nearest landmark"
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
                name="PresentAddress.AddressLine2"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PresentAddress.Landmark"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* City and State */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="presentCity" className="form-label fw-semibold mb-0">
                City <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.City">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentCity"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter city"
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="presentState" className="form-label fw-semibold mb-0">
                State <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.State">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentState"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter state"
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
                name="PresentAddress.City"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PresentAddress.State"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* PinCode and Country */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="presentPinCode" className="form-label fw-semibold mb-0">
                PinCode <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.PinCode">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentPinCode"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter pincode"
                      maxLength={6}
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="presentCountry" className="form-label fw-semibold mb-0">
                Country <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PresentAddress.Country">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="presentCountry"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter country"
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
                name="PresentAddress.PinCode"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PresentAddress.Country"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Residing Since */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label className="form-label fw-semibold mb-0">Residing Since <span className="text-danger">*</span></label>
            </div>
            <div className="col-12 col-md-2">
              <FastField name="PresentAddress.ResidingSinceMonth">
                {({ field, meta }) => (
                  <select
                      id="presentResidingSinceMonth"
                      {...field}
                      className={`form-select form-select-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      value={field.value || ""}
                    >
                      <option value="">Month</option>
                      {monthOptions.map((month) => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <FastField name="PresentAddress.ResidingSinceYear">
                {({ field, meta }) => (
                  <select
                      id="presentResidingSinceYear"
                      {...field}
                      className={`form-select form-select-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      value={field.value || ""}
                    >
                      <option value="">Year</option>
                      {years.map((year) => (
                        <option key={year.value} value={year.value}>
                          {year.label}
                        </option>
                      ))}
                    </select>
                )}
              </FastField>
            </div>
          </div>
          <div className="row">
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-2">
              <ErrorMessage
                name="PresentAddress.ResidingSinceMonth"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="col-12 col-md-2">
              <ErrorMessage
                name="PresentAddress.ResidingSinceYear"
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

      {/* Permanent Address Section */}
      <div className="mb-3">
        <h6 className="fw-bold mb-3 d-flex align-items-center" style={{ color: "#495057" }}>
          <House className="me-2" size={20} style={{ color: "#198754" }} />
          Permanent Address
        </h6>

        {/* Same as Present Address Checkbox - Only show in edit mode */}
        {!readOnly && (
          <div className="mb-3">
            <div className="form-check">
              <input
                type="checkbox"
                id="sameAsPresent"
                className="form-check-input"
                checked={isSameAsPresent}
                onChange={(e) => setIsSameAsPresent(e.target.checked)}
                style={{
                  minWidth: "20px",
                  minHeight: "20px",
                }}
              />
              <label
                htmlFor="sameAsPresent"
                className="form-check-label fw-semibold ms-2"
                style={{
                  cursor: "pointer",
                  fontSize: window.innerWidth < 576 ? "0.875rem" : "1rem",
                }}
              >
                Same as Present Address
              </label>
            </div>
          </div>
        )}

        {/* Flat No and Address Line 1 */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="permanentFlatNo" className="form-label fw-semibold mb-0">
                Flat No. / House No. <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.FlatNo">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentFlatNo"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter flat/house number"
                      disabled={isSameAsPresent}
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="permanentAddressLine1" className="form-label fw-semibold mb-0">
                Address Line 1 <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.AddressLine1">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentAddressLine1"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter address line 1"
                      disabled={isSameAsPresent}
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
                name="PermanentAddress.FlatNo"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PermanentAddress.AddressLine1"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Address Line 2 and Nearest Landmark */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="permanentAddressLine2" className="form-label fw-semibold mb-0">
                Address Line 2
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.AddressLine2">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentAddressLine2"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter address line 2"
                      disabled={isSameAsPresent}
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="permanentLandmark" className="form-label fw-semibold mb-0">
                Nearest Landmark
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.Landmark">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentLandmark"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter nearest landmark"
                      disabled={isSameAsPresent}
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
                name="PermanentAddress.AddressLine2"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PermanentAddress.Landmark"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* City and State */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="permanentCity" className="form-label fw-semibold mb-0">
                City <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.City">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentCity"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter city"
                      disabled={isSameAsPresent}
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="permanentState" className="form-label fw-semibold mb-0">
                State <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.State">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentState"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter state"
                      disabled={isSameAsPresent}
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
                name="PermanentAddress.City"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PermanentAddress.State"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* PinCode and Country */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label htmlFor="permanentPinCode" className="form-label fw-semibold mb-0">
                PinCode <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.PinCode">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentPinCode"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter pincode"
                      disabled={isSameAsPresent}
                      maxLength={6}
                      value={field.value || ""}
                    />
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="permanentCountry" className="form-label fw-semibold mb-0">
                Country <span className="text-danger">*</span>
              </label>
            </div>
            <div className="col-12 col-md-4">
              <FastField name="PermanentAddress.Country">
                {({ field, meta }) => (
                  <input
                      type="text"
                      id="permanentCountry"
                      {...field}
                      className={`form-control form-control-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      placeholder="Enter country"
                      disabled={isSameAsPresent}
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
                name="PermanentAddress.PinCode"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-4">
              <ErrorMessage
                name="PermanentAddress.Country"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
          </div>
        </div>

        {/* Residing Since */}
        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-2">
              <label className="form-label fw-semibold mb-0">Residing Since <span className="text-danger">*</span></label>
            </div>
            <div className="col-12 col-md-2">
              <FastField name="PermanentAddress.ResidingSinceMonth">
                {({ field, meta }) => (
                  <select
                      id="permanentResidingSinceMonth"
                      {...field}
                      className={`form-select form-select-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      disabled={isSameAsPresent}
                      value={field.value || ""}
                    >
                      <option value="">Month</option>
                      {monthOptions.map((month) => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                )}
              </FastField>
            </div>
            <div className="col-12 col-md-2">
              <FastField name="PermanentAddress.ResidingSinceYear">
                {({ field, meta }) => (
                  <select
                      id="permanentResidingSinceYear"
                      {...field}
                      className={`form-select form-select-sm ${
                        meta.touched && meta.error ? "is-invalid" : ""
                      }`}
                      disabled={isSameAsPresent}
                      value={field.value || ""}
                    >
                      <option value="">Year</option>
                      {years.map((year) => (
                        <option key={year.value} value={year.value}>
                          {year.label}
                        </option>
                      ))}
                    </select>
                )}
              </FastField>
            </div>
          </div>
          <div className="row">
            <div className="d-none d-md-block col-md-2"></div>
            <div className="col-12 col-md-2">
              <ErrorMessage
                name="PermanentAddress.ResidingSinceMonth"
                component="div"
                className="text-danger small mt-1"
              />
            </div>
            <div className="col-12 col-md-2">
              <ErrorMessage
                name="PermanentAddress.ResidingSinceYear"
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
 * Dynamic Validation Schema for ResidentDetails
 */
ResidentDetails.getFieldSchema = (formConfig) => {
  const addressSchema = Yup.object().shape({
    FlatNo: Yup.string()
      .required("Flat/House number is required")
      .max(50, "Flat/House number must not exceed 50 characters"),
    AddressLine1: Yup.string()
      .required("Address Line 1 is required")
      .max(100, "Address Line 1 must not exceed 100 characters"),
    AddressLine2: Yup.string().max(
      100,
      "Address Line 2 must not exceed 100 characters"
    ),
    Landmark: Yup.string().max(
      100,
      "Landmark must not exceed 100 characters"
    ),
    City: Yup.string()
      .required("City is required")
      .max(50, "City must not exceed 50 characters"),
    State: Yup.string()
      .required("State is required")
      .max(50, "State must not exceed 50 characters"),
    PinCode: Yup.string()
      .required("PinCode is required")
      .matches(/^\d{6}$/, "PinCode must be exactly 6 digits"),
    Country: Yup.string()
      .required("Country is required")
      .max(50, "Country must not exceed 50 characters"),
    ResidingSinceMonth: Yup.number().required("Month is required"),
    ResidingSinceYear: Yup.number().required("Year is required"),
  });

  const fieldSchema = Yup.object().shape({
    PresentAddress: addressSchema,
    PermanentAddress: addressSchema,
  });

  return fieldSchema;
};

/**
 * Get initial values for ResidentDetails component
 * @returns {Object} Initial values for ResidentDetails form
 */
ResidentDetails.getInitialValues = () => {
  return {
    PresentAddress: {
      FlatNo: "",
      AddressLine1: "",
      AddressLine2: "",
      Landmark: "",
      City: "",
      State: "",
      PinCode: "",
      Country: "",
      ResidingSinceMonth: "",
      ResidingSinceYear: "",
    },
    PermanentAddress: {
      FlatNo: "",
      AddressLine1: "",
      AddressLine2: "",
      Landmark: "",
      City: "",
      State: "",
      PinCode: "",
      Country: "",
      ResidingSinceMonth: "",
      ResidingSinceYear: "",
    },
  };
};

export default ResidentDetails;
