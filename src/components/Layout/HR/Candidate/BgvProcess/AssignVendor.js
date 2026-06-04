import React, { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";
import "../styles/assignVendor.css";
import { Message } from 'primereact/message';
import {
  GetVendorDropDownList
} from "../../../../../services/HR/CandidateService";
const AssignVendor = ({ visible, onHide, selectedIds, onInitiateSelectedCandidateForBackgoundProcess, toast }) => {
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [vendor, setVendor] = useState("");
  const [remarks, setRemarks] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    GetVendorDropDownList(4, 1, true).then((res) => {
      if (res?.isSuccess) {
        setVendorOptions(res?.result);
      }
    });
  }, []);


  const handleSave = async (e) => {
    e.preventDefault();

    if (!vendor?.title) {
      setErrors({ vendor: 'Vendor is required' });
      return;
    }
    if (!remarks) {
      setErrors({ remarks: 'Remarks is required.' });
      return;
    }
    if (remarks.trim().length > 500) {
      setErrors({ remarks: 'Remarks should be less than 500 characters' });
      return
    }

    onHide();
    const resp = onInitiateSelectedCandidateForBackgoundProcess("BGV Process", selectedIds, vendor.id, remarks)
  };
  const handleCancel = () => {
    onHide();
  };

  const handleSuccessDialogClose = () => {
    setShowSuccessDialog(false);
    setSelectedVendor(null);
    setRemarks("");
  };

  return (
    <>
      {/* Assign Vendor Dialog */}
      <Dialog
        visible={visible}
        onHide={onHide}
        header="Assign Vendor"
        modal
        className="assign-vendor-dialog"
        style={{ width: "35dvw" }}
        closable={true}
      >
        <div className="assign-vendor-content">
          {/* Select Vendor */}
          <div className="form-group">
            <label htmlFor="vendor" className="form-label">
              Select Vendor
            </label>
            <Dropdown
              name="vendor"
              value={vendor}
              invalid={errors.vendor}
              onChange={(e) => {
                const selectedValue = e.target.value;
                setVendor(selectedValue);
                if (selectedValue) {
                  setErrors((prev) => ({
                    ...prev,
                    vendor: ''
                  }));
                }
              }}
              options={vendorOptions}
              optionLabel="title"
              filter
              placeholder="Select vendor"
              className="form-dropdown" />
            {errors.vendor && <Message severity="error" text={errors.vendor} />}
          </div>

          {/* Remarks */}
          <div className="form-group">
            <label htmlFor="remarks" className="form-label">
              Remarks
            </label>
            <InputTextarea
              id="remarks"
              value={remarks}
              onChange={(e) => {
                const value = e.target.value;
                setRemarks(value);
                if (value.trim()) {
                  setErrors((prev) => ({
                    ...prev,
                    remarks: ''
                  }));
                }
              }}
              rows={4}
              placeholder="Enter remarks..."
              className="form-textarea"
            />
            {errors.remarks && <Message severity="error" text={errors.remarks} />}
          </div>

          {/* Buttons */}
          <div className="form-buttons">
            <Button
              label="Cancel"
              className="p-button-outlined"
              onClick={handleCancel}
            />
            <Button
              label="Save"
              className="p-button-primary"
              onClick={(e) => handleSave(e)}
            />
          </div>
        </div>
      </Dialog>

      {/* Success Dialog */}
      <Dialog
        visible={showSuccessDialog}
        onHide={handleSuccessDialogClose}
        className="success-dialog"
        style={{ width: "400px" }}
        modal
        closable={false}
        showHeader={false}
      >
        <div className="success-content">
          <div className="success-icon-wrapper">
            <i className="pi pi-check-circle success-icon"></i>
          </div>
          <h3 className="success-title">Successfully</h3>
          <p className="success-message">
            You have successfully assigned vendor
          </p>
          <Button
            label="OK"
            className="p-button-primary success-ok-btn"
            onClick={handleSuccessDialogClose}
          />
        </div>
      </Dialog>
    </>
  );
};

export default AssignVendor;
