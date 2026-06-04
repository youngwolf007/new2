export default function DocumentRow({
  label,
  file,
  imageUrl,
  pdfUrl,
  onDownLoad,
  onView,
}) {
  const fileUrl = pdfUrl || imageUrl;
  const isPdf =
    file?.isPdf ||
    (!imageUrl && pdfUrl) ||
    (fileUrl && fileUrl.toLowerCase().endsWith(".pdf"));
  return (
    <div className="mt-0">
      <div className="d-flex flex-column">
        <div className="doc-label mb-0">
          <strong className="detail-value text-start fw-bold">
            {file.label}
          </strong>
        </div>
      </div>
      <div className="doc-box">
        <div>
          <div className="doc-name">{file?.name || "No file"}</div>
          {/* <div className="doc-size">{file?.size || '0 KB'}</div> */}
        </div>

        <div className="doc-actions">
          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() =>
              onView(
                fileUrl,
                file?.name || "Document",
                isPdf ? "application/pdf" : "image"
              )
            }
          >
            <i className="bi bi-eye"></i>
          </button>

          <button
            className="btn btn-outline-primary btn-sm"
            onClick={() =>
              onDownLoad(
                fileUrl,
                file?.name || "Document",
                isPdf ? "application/pdf" : "image"
              )
            }
          >
            <i className="bi bi-download"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
