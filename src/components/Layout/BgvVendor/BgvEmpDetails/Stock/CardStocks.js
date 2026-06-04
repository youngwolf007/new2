import { useRef, useState } from "react";
import { Galleria } from "primereact/galleria";
import DocumentStock from "./DocumentStock";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
const CardStocks = ({ stockData, selectedCandidate }) => {
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!stockData) {
    return <div>No passport data available</div>;
  }
  const handleDownload = async (fileUrl, name, type) => {
    try {
      fileUrl = await getFileByCandidateID(
        selectedCandidate,
        "StockEquityDetails",
        stockData.formUID,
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
        (stockData?.documents || []).map(async (doc) => {
          const fileName = doc.imageUrl || doc.imageUrl;

          const fileUrl = await getFileByCandidateID(
            selectedCandidate,
            "StockEquityDetails",
            stockData.formUID,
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
        <div className="col-lg-5 col-md-6 mb-2">
          <strong className="detail-value text-start fw-bold">
            {stockData?.IsStockEquityHolder ? "Yes" : "No"}
          </strong>
          <div className="detail-label">
            Do you hold or receive compensation in the form of Stocks, RSUs, or
            Stock, RSUs, or Stock Options.
          </div>
        </div>
        <div className="col-lg-5 col-md-6 mb-2">
          <div className="detail-label">Equity Type or Brokerage</div>
          <strong className="detail-value text-start fw-bold">
            {stockData?.EquityTypeBrokerage}
          </strong>
        </div>
      </div>
      <div className="row mt-3">
        <div className="col-md-12">
          <strong className="detail-value text-start fw-bold">
            Proof of stocks
          </strong>
          {stockData.documents &&
            stockData.documents.map((doc, index) => {
              const fileUrl = doc.imageUrl || doc.imageUrl;
              const isPdf =
                doc.type === "application/pdf" ||
                (doc.pdfUrl && !doc.imageUrl) ||
                fileUrl?.toLowerCase().endsWith(".pdf");

              return (
                <DocumentStock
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

export default CardStocks;
