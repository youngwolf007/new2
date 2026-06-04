import { useRef, useState } from "react";
import { Galleria } from "primereact/galleria";
import DocumentPassport from "./DocumentPassport";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
const CardPassport = ({ passportData, selectedCandidate }) => {
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    // Keep only date part
    const onlyDate = dateStr.split("T")[0]; // "1984-10-27"
    const [yyyy, mm, dd] = onlyDate.split("-");
    return `${dd}/${mm}/${yyyy}`;
  };
  const openPreview = async (fileUrl, name, type) => {
    const url = await getFileByCandidateID(
      selectedCandidate,
      "PassportDetails",
      passportData.formUID,
      fileUrl
    );
    const isPdf =
      type === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");

    const items = [
      {
        itemImageSrc: url,
        thumbnailImageSrc: fileUrl,
        alt: name,
        title: name,
        isPdf: isPdf,
      },
    ];

    setImages(items);
    setTimeout(() => {
      if (galleriaRef.current) {
        galleriaRef.current.show();
      }
    }, 10);
  };

  if (!passportData) {
    return <div>No passport data available</div>;
  }

  return (
    <>
      <div className="card h-100 card-education">
        <div className="card-body">
          <div className="row">
            {/* UPDATED: Fields specific to Passport */}
            <PassportRow
              label="Has Passport"
              value={passportData?.HasPassport ? "Yes" : "No"}
            />
            <PassportRow
              label="Passport Number"
              value={passportData?.PassportNumber}
            />
            <PassportRow
              label="Issue Date"
              value={formatDate(passportData?.IssueDate)}
            />
            <PassportRow
              label="Expiry Date"
              value={formatDate(passportData?.ExpiryDate)}
            />
            {/* <PassportRow label="Place of Issue" value={passportData.placeOfIssue} /> */}
          </div>
          <div className="row">
            <div className="col-md-12">
              {passportData.documents &&
                passportData.documents.map((doc, index) => {
                  const fileUrl = doc.fileUrl || doc.imageUrl;
                  const isPdf =
                    doc.type === "application/pdf" ||
                    (doc.pdfUrl && !doc.fileUrl) ||
                    fileUrl?.toLowerCase().endsWith(".pdf");

                  return (
                    <DocumentPassport
                      key={index}
                      file={{
                        name: doc.name,
                        size: doc.size,
                        isPdf: isPdf,
                      }}
                      imageUrl={fileUrl}
                      selectedCandidate={selectedCandidate}
                      formUID={passportData.formUID}
                      pdfUrl={fileUrl}
                      onView={() =>
                        openPreview(
                          fileUrl,
                          doc.name,
                          isPdf ? "application/pdf" : "image"
                        )
                      }
                    />
                  );
                })}
            </div>
          </div>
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
        showItemNavigators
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
const PassportRow = ({ label, value }) => (
  <div className="col-md-3 mb-2">
    <strong className="detail-value text-start fw-bold">
      {value || "N/A"}
    </strong>
    <div className="detail-label">{label}</div>
  </div>
);

export default CardPassport;
