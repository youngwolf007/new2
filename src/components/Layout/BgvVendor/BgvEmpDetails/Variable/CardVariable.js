import { useRef, useState } from "react";
import { Galleria } from "primereact/galleria";
import DocumentVariable from "./DocumentVariable";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
const CardVariable = ({ variableData, selectedCandidate }) => {
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const hasMultipleDocuments =
    variableData.documents && variableData.documents.length > 1;
  if (!variableData) {
    return <div>No passport data available</div>;
  }
  const handleDownload = async (fileUrl, name, type) => {
    try {
      fileUrl = await getFileByCandidateID(
        selectedCandidate,
        "VariablePayDetails",
        variableData.formUID,
        fileUrl
      );
      const response = await fetch(fileUrl);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = name || "document";

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed", error);
    }
  };
  const openPreview = async (index) => {
    try {
      const galleriaItems = await Promise.all(
        (variableData?.documents || []).map(async (doc) => {
          const fileName = doc.imageUrl || doc.imageUrl;

          const fileUrl = await getFileByCandidateID(
            selectedCandidate,
            "VariablePayDetails",
            variableData.formUID,
            fileName
          );

          const isPdf =
            doc.type === "application/pdf" ||
            fileName?.toLowerCase().endsWith(".pdf");

          return {
            itemImageSrc: fileUrl,
            thumbnailImageSrc: fileUrl,
            alt: doc.name,
            title: doc.label,
            isPdf: isPdf,
          };
        })
      );

      setImages(galleriaItems);
      setActiveIndex(index);

      setTimeout(() => {
        if (galleriaRef.current) {
          galleriaRef.current.show();
        }
      }, 10);
    } catch (error) {
      console.error("Error loading preview:", error);
    }
  };

  return (
    <>
      <div className="row justify-content-between">
        {/* UPDATED: Fields specific to Passport */}
        <div className="col-auto mb-2">
          <VariableRow
            label="Did you receive any variable Pay, Bonus or Cash Incentive during the period being verified?"
            value={variableData?.IsVariablePay ? "Yes" : "No"}
          />
        </div>
        <div className="col-md-3 mb-2">
          <VariableRow
            label="Payout Date/Period"
            value={variableData?.VariablePayoutPeriod}
          />
        </div>
        {/* <PassportRow label="Place of Issue" value={passportData.placeOfIssue} /> */}
      </div>
      <div className="row mt-3">
        <div className="col-md-12">
          <strong className="detail-value text-start fw-bold">
            Proof of Variables
          </strong>
          {variableData.documents &&
            variableData.documents.map((doc, index) => {
              const fileUrl = doc.imageUrl || doc.imageUrl;
              const isPdf =
                doc.type === "application/pdf" ||
                (doc.imageUrl && !doc.imageUrl) ||
                fileUrl.toLowerCase().endsWith(".pdf");

              return (
                <DocumentVariable
                  key={index}
                  file={{
                    name: doc.name,
                    size: doc.size,
                    isPdf: isPdf,
                  }}
                  imageUrl={doc.imageUrl}
                  pdfUrl={doc.imageUrl}
                  onDownLoad={() =>
                    handleDownload(
                      fileUrl,
                      doc.name,
                      isPdf ? "application/pdf" : "image"
                    )
                  }
                  onView={() => openPreview(index)}
                />
              );
            })}
        </div>
      </div>

      <Galleria
        ref={galleriaRef}
        value={images}
        activeIndex={activeIndex}
        onItemChange={(e) => setActiveIndex(e.index)}
        numVisible={1}
        circular
        fullScreen
        showItemNavigators={hasMultipleDocuments}
        showThumbnails={false}
        zoomInIcon="bi bi-zoom-in"
        zoomOutIcon="bi bi-zoom-out"
        style={{ zIndex: 9999 }}
        item={(item) =>
          item.isPdf ? (
            <iframe
              src={item.itemImageSrc}
              title={item.alt}
              style={{
                width: "70vw",
                height: "100vh",
                border: "none",
                overflow: "auto",
                pointerEvents: "auto",
              }}
            />
          ) : (
            <img
              src={item.itemImageSrc}
              alt={item.alt}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          )
        }
      />
    </>
  );
};

// UPDATED: Renamed component for clarity
const VariableRow = ({ label, value }) => (
  <>
    <strong className="detail-value text-start fw-bold">
      {value || "N/A"}
    </strong>
    <div className="detail-label">{label}</div>
  </>
);

export default CardVariable;
