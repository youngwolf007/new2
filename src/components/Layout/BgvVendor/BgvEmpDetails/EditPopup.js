import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { useState } from "react";
import { VerifyForm } from "../../../../services/piForm/piFormService";
export default function EditPopup({
  selectedCandidate,
  formUID,
  formName,
  visible,
  onRemarksUpdated,
  onHide,
  title,
  toast,
}) {
  const [decision, setDecision] = useState(true);
  const [remarks, setRemarks] = useState("");
  const handleFormAcceptedRejected = async () => {
    if (decision === false && remarks === "") {
      toast.current.show({
        severity: "error",
        summary: "Please Enter Remarks",
        life: 2000,
      });
      return;
    }
    const res = await VerifyForm(
      formName,
      formUID,
      selectedCandidate,
      decision,
      remarks
    );
    if (res.isSuccess) {
      onHide();
      toast.current.show({
        severity: "success",
        summary: "Status Successfully Saved !",
        life: 2000,
      });
    } else {
      toast.current.show({
        severity: "error",
        summary: "Failed to re-evaluate!",
        life: 2000,
      });
    }
    onRemarksUpdated();
  };
  return (
    <Dialog
      header={`${title} Remarks`}
      visible={visible}
      style={{ width: "600px" }}
      onHide={onHide}
      draggable={false}
      resizable={false}
    >
      <div className="popup-body">
        <div className="d-flex  flex-wrap gap-4">
          <div className="d-flex  align-items-center">
            <RadioButton
              inputId="approve"
              value="Cheese"
              name="decision"
              checked={decision === true}
              onChange={() => setDecision(true)}
            />
            <label htmlFor="approve" className="ms-2">
              Approve
            </label>
          </div>
          <div className="d-flex align-items-center">
            <RadioButton
              inputId="reject"
              value="Mushroom"
              name="decision"
              checked={decision === false}
              onChange={() => setDecision(false)}
            />
            <label htmlFor="reject" className="ms-2">
              Reject
            </label>
          </div>
        </div>
        {/* Radio Buttons */}
        {/* Remarks */}
        <div className="my-3">
          <strong className="popup-label">Remarks</strong>
          <textarea
            className="form-control mt-2"
            rows="5"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        {/* Footer */}
        <div className="row align-content-end">
          <div className="col text-end">
            <button
              className="btn btn-outline-dark btn-sm me-3"
              onClick={onHide}
            >
              Cancel
            </button>
            <button
              className="btn btn-dark btn-sm"
              onClick={handleFormAcceptedRejected}
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
