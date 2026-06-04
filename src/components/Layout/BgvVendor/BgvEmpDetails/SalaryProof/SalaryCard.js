import { useRef, useState, useEffect } from "react";
import { Galleria } from "primereact/galleria";
import DocumentRow from "./DocumentRow";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
import { months } from "../../../../../utils/Constant";
const SalaryCard = ({ salaryData, selectedCandidate }) => {
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  if (!salaryData) {
    return <div>No passport data available</div>;
  }
  const getMonthName = (monthId) => {
    const month = months.find((m) => m.id == monthId);
    return month ? month.title : monthId;
  };

  const handleDownload = async (fileUrl, name, type) => {
    try {
      fileUrl = await getFileByCandidateID(
        selectedCandidate,
        "SalarySlipsDetails",
        salaryData.formUID,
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
        (salaryData?.SalarySlips || []).map(async (doc) => {
          const fileName = doc.imageUrl || doc.imageUrl;

          const fileUrl = await getFileByCandidateID(
            selectedCandidate,
            "SalarySlipsDetails",
            salaryData.formUID,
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
      <div className="row mb-3">
        <div className="col-md-12">
          {salaryData.SalarySlips &&
            salaryData.SalarySlips.map((doc, index) => {
              const fileUrl = doc.imageUrl || doc.imageUrl;
              const isPdf =
                doc.type === "application/pdf" ||
                (doc.imageUrl && !doc.imageUrl) ||
                fileUrl.toLowerCase().endsWith(".pdf");

              return (
                <DocumentRow
                  key={index}
                  file={{
                    label: getMonthName(doc.Month) + " " + doc.Year,
                    name: doc.name,
                    size: 10,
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

export default SalaryCard;
