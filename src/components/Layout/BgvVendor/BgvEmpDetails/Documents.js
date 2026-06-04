import { useRef, useState, useEffect } from "react";
import { Galleria } from "primereact/galleria";
import DocumentRow from "./DocumentRow";
import RemarksRow from "./RemarksRow";
import {
  getFileByCandidateID,
  VerifyForm,
  getCommentHistoryData,
} from "../../../../services/piForm/piFormService";
export default function Documents({
  datadocumentPan,
  datadocumentAdhar,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) {
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [imagePanUrl, setImagePanUrl] = useState(null);
  const [imageAdharUrl, setImageAdharUrl] = useState(null);
  const [commentHistory, setCommentHistory] = useState([]);
  useEffect(() => {
    const fetchImage = async () => {
      try {
        if (!datadocumentPan) return {};
        const url = await getFileByCandidateID(
          selectedCandidate,
          "PanDetails",
          datadocumentPan?.formUID,
          datadocumentPan?.documents[0]?.fileUrl
        );
        setImagePanUrl(url);
      } catch (err) {
        console.log(err);
      }
    };
    fetchImage();
  }, [datadocumentPan]);

  useEffect(() => {
    const fetchImage = async () => {
      try {
        if (!datadocumentPan) return {};
        const url = await getFileByCandidateID(
          selectedCandidate,
          "AdharDetails",
          datadocumentAdhar?.formUID,
          datadocumentAdhar?.documents[0]?.fileUrl
        );
        setImageAdharUrl(url);
      } catch (err) {
        console.log(err);
      }
    };
    fetchImage();
  }, [datadocumentAdhar, refreshRemarks]);

  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          datadocumentAdhar?.formUID
        );
        setCommentHistory(Object.values(dataHistory));
        if (dataHistory.length > 1) {
          setIsExpanded(false);
        } else {
          setIsExpanded(true);
        }
      } catch (err) {
        console.log(err);
      }
    };
    getHistoryCommentData();
  }, [datadocumentAdhar, refreshRemarks]);

  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  const openPreview = (fileUrl, name, type) => {
    const isPdf =
      type === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");

    const items = [
      {
        itemImageSrc: fileUrl,
        thumbnailImageSrc: fileUrl,
        alt: name,
        title: name,
        isPdf: isPdf,
      },
    ];

    setImages(items);

    // ⛳ IMPORTANT: open via ref AFTER items are set
    setTimeout(() => {
      if (galleriaRef.current) {
        galleriaRef.current.show();
      }
    }, 10);
  };

  return (
    <>
      <div className="card">
        <CardHeader
          onRemarksUpdated={handleRefresh}
          selectedCandidate={selectedCandidate}
          title="Documents Details"
          statusPan={datadocumentPan.status}
          statusAdhar={datadocumentAdhar.status}
        />
        <div className="card-body">
          <DocumentRow
            onRemarksUpdated={handleRefresh}
            label="Pancard"
            file={{
              id: datadocumentPan?.PanNumber,
              name: datadocumentPan?.documents[0]?.name,
              size: "125 KB",
            }}
            status={datadocumentPan.status}
            imageUrl={imagePanUrl}
            onView={(url) =>
              openPreview(url, datadocumentPan?.documents[0]?.name, "image")
            }
            selectedCandidate={selectedCandidate}
            formUID={datadocumentPan?.formUID}
            formName={datadocumentPan?.formName}
            toast={toast}
          />
          <DocumentRow
            onRemarksUpdated={handleRefresh}
            label="Aadhar Card"
            file={{
              id: datadocumentAdhar?.AdharNumber,
              name: datadocumentAdhar?.documents[0]?.name,
              size: "255 KB",
            }}
            status={datadocumentAdhar?.status}
            pdfUrl={imageAdharUrl}
            onView={(url) =>
              openPreview(url, datadocumentAdhar?.documents[0]?.name, "image")
            }
            selectedCandidate={selectedCandidate}
            formUID={datadocumentAdhar?.formUID}
            formName={datadocumentAdhar?.formName}
            toast={toast}
          />
          {commentHistory.length > 0 && (
            <div className="row hr-remarks border-top">
              <div className="col-md-12">
                <h5 className="title">HR Comments</h5>
              </div>
              <div className="col-md-12">
                {/* Map through the visible remarks */}
                {visibleRemarks.map((remark) => (
                  <RemarksRow
                    key={remark?.formId}
                    reviewer={remark?.reviewedBy}
                    status={remark?.reviewedStatusName}
                    datetime={remark?.reviewedDate}
                    remarks={remark?.reviewerRemarks}
                  />
                ))}
                {/* Show More / Show Less Link */}
                {commentHistory.length > 1 && (
                  <div className="row mt-1">
                    <div className="col-12 text-end">
                      <span
                        className="text-primary"
                        style={{
                          cursor: "pointer",
                          textDecoration: "underline",
                        }}
                        onClick={() => setIsExpanded(!isExpanded)}
                      >
                        {isExpanded ? (
                          <>
                            Show less <i className="bi bi-chevron-up"></i>
                          </>
                        ) : (
                          <>
                            Show more <i className="bi bi-chevron-down"></i>
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GALLERIA PREVIEW */}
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
}

const CardHeader = ({
  onRemarksUpdated,
  selectedCandidate,
  title,
  statusPan,
  statusAdhar,
}) => {
  const statusStyles = {
    Accepted: "verified",
    Rejected: "rejected",
    Pending: "inProgress",
  };
  return (
    <div className="card-header custom-header">
      <span>{title}</span>
      <div className="header-actions">
        <span
          className={
            statusPan !== "Accepted"
              ? statusStyles[statusPan]
              : statusAdhar !== "Accepted"
                ? statusStyles[statusAdhar]
                : statusStyles[statusAdhar]
          }
        >
          {statusPan !== "Accepted"
            ? statusPan
            : statusAdhar !== "Accepted"
              ? statusAdhar
              : statusAdhar}
        </span>
      </div>
    </div>
  );
};
