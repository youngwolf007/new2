import { useRef, useState, useEffect } from "react";
import { Galleria } from "primereact/galleria";
import DocumentRow from "./DocumentRow";
import RemarksRow from "../RemarksRow";
import EditButton from "../../../../common/EditButton";
import EditPopup from "../EditPopup";
import SalaryCard from "./SalaryCard";
import { getCommentHistoryData } from "../../../../../services/piForm/piFormService";
export default function SalaryProof({
  dataSalaryProof,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) {
  const galleriaRef = useRef(null);

  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);
  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          dataSalaryProof?.formUID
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
  }, [dataSalaryProof, refreshRemarks]);
  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  return (
    <>
      <div className="card">
        <CardHeader
          onRemarksUpdated={handleRefresh}
          selectedCandidate={selectedCandidate}
          formUID={dataSalaryProof?.formUID}
          formName="SalarySlipsDetails"
          title="Salary Proof"
          status={dataSalaryProof?.status}
          toast={toast}
        />
        {/* <CardHeader title="Salary Proof" status="Approved" /> */}
        <div className="card-body">
          <SalaryCard
            salaryData={dataSalaryProof}
            selectedCandidate={selectedCandidate}
          />
          {commentHistory.length > 0 && (
            <div className="row hr-remarks border-top mt-4">
              <div className="col-md-12">
                <h5 className="title">HR Comments</h5>
              </div>
              <div className="col-md-12">
                {/* Map through the visible remarks */}
                {visibleRemarks.map((remark) => (
                  <RemarksRow
                    key={remark.formId}
                    reviewer={remark.reviewedBy}
                    status={remark.reviewedStatusName}
                    datetime={remark.reviewedDate}
                    remarks={remark.reviewerRemarks}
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
  formUID,
  formName,
  title,
  status,
  toast,
}) => {
  const [showEdit, setShowEdit] = useState(false);
  const statusStyles = {
    Accepted: "verified",
    Rejected: "rejected",
    Pending: "inProgress",
  };
  return (
    <div className="card-header custom-header">
      <span>{title}</span>
      <div className="header-actions">
        <span className={statusStyles[status] || "inProgress"}>{status}</span>
        {status && status !== "Accepted" && (
          <EditButton onClick={() => setShowEdit(true)} />
        )}

        {/* FIXED: Title prop consistency */}
        <EditPopup
          selectedCandidate={selectedCandidate}
          formUID={formUID}
          formName={formName}
          visible={showEdit}
          onRemarksUpdated={onRemarksUpdated}
          onHide={() => setShowEdit(false)}
          title="Salary Details"
          toast={toast}
        />
      </div>
    </div>
  );
};
