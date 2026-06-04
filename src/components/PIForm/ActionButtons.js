
// ActionButtons.js
import React, { useEffect, useState } from "react";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { ErrorMessage, FastField, useFormikContext } from "formik";
import { InputTextarea } from "primereact/inputtextarea";


export default function ActionButtons({
  mode,
  isOptional,
  onSkip,
  onAccept,
  onReject,
  onCancel,
  isSubmitting,
  resetForm,
  isDisabled = false,
  isDeclaration = false,
  onFinalSubmit,
  status=null
}) {
  //const [remarks, setRemarks] = useState("");
  const { values, setFieldValue } = useFormikContext();

  // Set the rejection reason in Formik values when it changes
  // useEffect(() => {
  //   setFieldValue('remarks', remarks);
  // }, [remarks, setFieldValue]);

  const handleAccept = async () => {
    if(!!isDisabled)return;
    setFieldValue('decision', 'accept');
    await onAccept();
  };

  const handleReject = async () => {
    if(!!isDisabled)return;
    setFieldValue('decision', 'reject');
    await onReject();
  };

  const handleCancel = async () => {
    if(!!isDisabled)return;
    if (mode === "update" && !!onCancel) {
      await onCancel();
    } else {
      resetForm();
    }
  };

  const handleFinalSubmitClick = async (e) => {
    e.preventDefault();
    // await submitForm?.();
    
    // if (!allComplete || declarationLocked) {
    //   setShowFormStatus(true);
    //   return;
    // }
    
    await onFinalSubmit();
  };
  // Fill/Update Mode
  if (mode === "fill" || mode === "update") {
    if (isDeclaration) {
      return (
      <div className="d-flex flex-row gap-2 mt-4">
          <Button
            type="button"
            label="Submit"
            icon="pi pi-check"
            className="btn btn-success"
            onClick={handleFinalSubmitClick}
            disabled={isSubmitting || isDisabled}
          />
        </div>
      );
    }
    return (
      <div className="d-flex flex-row gap-2 mt-4">
        {isOptional && (
          <Button
            type="button"
            label="Skip"
            icon="pi pi-forward"
            className="btn btn-primary"
            onClick={onSkip}
            disabled={isSubmitting || isDisabled}
          />
        )}
        <Button
          type="button"
          label="Clear"
          icon="pi pi-times"
          className="btn btn-outline-secondary"
          onClick={handleCancel}
          disabled={isSubmitting || isDisabled}
        />
        <Button
          type="submit"
          label={mode === "fill" ? "Save and Next" : "Save and Next"}
          icon="pi pi-check"
          className="btn btn-primary"
          disabled={isSubmitting || isDisabled}
          loading={isSubmitting}
        />
      </div>
    );
  }

  // Review Mode
  if (mode === "review") {
    if (isDeclaration) {
      return null;
    }
    return (
      <div className="mt-1">
        {/* <FastField
          name="remarks"
          render={({ field }) => (
            <InputTextarea
              {...field}
              value={remarks}
              onChange={(e) => {
                //setRemarks(e.target.value);
                // Also update the Formik field value
                setFieldValue('remarks', e.target.value);
              }}
              placeholder="Remarks"
              className="w-100"
              disabled={isSubmitting || isDisabled}
            />
          )}
        /> */}
        <FastField name="remarks">
          {({ field, meta }) => (
            <input
              type="text"
              id="remarks"
              {...field}
              className={`form-control form-control ${meta.touched && meta.error ? "is-invalid" : ""}`}
              placeholder="Enter reason for approval or rejection (if any)"
              value={field.value || ""}
              disabled={isDisabled}
            />
            )}
        </FastField>
        <ErrorMessage name="remarks" component="div" className="text-danger small mt-1" />

        <div className="d-flex flex-row gap-2 justify-content-end mt-3">
          <Button
            type="button"
            label="Reject"
            icon="pi pi-times"
            className="btn btn-danger"
            onClick={handleReject}
            disabled={isSubmitting || isDisabled || status==='rejected'}
            loading={isSubmitting}
          />
          <Button
            type="button"
            label="Accept"
            icon="pi pi-check"
            className="btn btn-success"
            onClick={handleAccept}
            disabled={isSubmitting || isDisabled || status==='accepted'}
            loading={isSubmitting}
          />
        </div>
      </div>
    );
  }

  // View Mode - Show read-only message
  // if (mode === "view") {
  //   return (
  //     <div className="mt-4 p-3 bg-blue-50 rounded-lg">
  //       <div className="text-sm text-blue-700">
  //         This form is in view mode.
  //       </div>
  //     </div>
  //   );
  // }

  return null;
}