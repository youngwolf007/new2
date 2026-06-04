import { useRef, useState, useEffect } from "react";
import EditPopup from "./EditPopup";
export default function DocumentRow({
  onRemarksUpdated,
  label,
  file,
  status,
  imageUrl,
  pdfUrl,
  onView,
  selectedCandidate,
  formUID,
  formName,
  toast,
}) {
  const getStatusInfo = () => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return {
          icon: "bi-check-circle-fill",
          text: "Approved",
          className: "text-success",
        };
      case "rejected":
        return {
          icon: "bi-x-circle-fill",
          text: "Rejected",
          className: "text-danger",
        };
      default:
        return "Pending";
    }
  };

  const statusInfo = getStatusInfo();
  // Determine the correct URL and type
  const fileUrl = pdfUrl || imageUrl;
  const isPdf =
    file?.type === "application/pdf" ||
    (pdfUrl && !imageUrl) ||
    (fileUrl && fileUrl.toLowerCase().endsWith(".pdf"));

  const handleDownload = async () => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = file?.name || "document";

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
    }
  };

  // Handler to pass correct arguments to parent's openPreview
  const handleView = () => {
    const type = isPdf ? "application/pdf" : "image";
    onView(fileUrl, file?.name || "Document", type);
  };

  return (
    <div className="mb-3">
      <div className="d-flex flex-column">
        <div className="doc-label mb-0">
          {label}: <span className="fw-bold">{file?.id || "N/A"}</span>
        </div>
      </div>
      <div className="doc-box">
        <div>
          <div className="doc-name">{file?.name || "No file"}</div>
          {/* <div className="doc-size">{file?.size || '0 KB'}</div> */}
        </div>

        <div className="doc-actions d-flex">
          {statusInfo == "Pending" && (
            <Actions
              onRemarksUpdated={onRemarksUpdated}
              selectedCandidate={selectedCandidate}
              formUID={formUID}
              formName={formName}
              toast={toast}
            />
          )}
          {statusInfo && (
            <span className={`ms-2 ${statusInfo.className}`}>
              <i className={`bi ${statusInfo.icon}`}></i> {statusInfo.text}
            </span>
          )}
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={handleView}
          >
            <i className="bi bi-eye"></i>
          </button>

          <button
            className="btn btn-outline-primary btn-sm"
            onClick={handleDownload}
          >
            <i className="bi bi-download"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
const Actions = ({
  onRemarksUpdated,
  selectedCandidate,
  formUID,
  formName,
  title,
  status,
  toast,
}) => {
  const [showEdit, setShowEdit] = useState(false);
  return (
    <>
      {/* <span className="status">{status}</span> */}
      <button
        className="btn btn-outline-primary btn-sm"
        onClick={() => setShowEdit(true)}
      >
        <i class="bi bi-pencil-square"></i>
      </button>

      <EditPopup
        selectedCandidate={selectedCandidate}
        formUID={formUID}
        formName={formName}
        visible={showEdit}
        onRemarksUpdated={onRemarksUpdated}
        onHide={() => setShowEdit(false)}
        title="Documents Details"
        toast={toast}
      />
    </>
  );
};
