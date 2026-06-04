import { useRef, useState, useEffect } from "react";
import { Galleria } from "primereact/galleria";
import AccordionEmp from "./AccordionEmp";
import DocumentEdu from "../EmpEducation/DocumentEdu";
import EditButton from "../../../../common/EditButton";
import EditPopup from "../EditPopup";
import RemarksRow from "../RemarksRow";
import { object } from "yup";
import { getCommentHistoryData } from "../../../../../services/piForm/piFormService";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
const WorkExpModal = ({
  dataLastEmployement,
  dataEmployement,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) => {
  const [workExperienceData, setWorkExperienceData] = useState([]);
  const [commentHistory, setCommentHistory] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    // Keep only date part
    const onlyDate = dateStr.split("T")[0]; // "1984-10-27"
    const [yyyy, mm, dd] = onlyDate.split("-");
    return `${dd}/${mm}/${yyyy}`;
  };

  useEffect(() => {
    const fetchData = () => {
      setWorkExperienceData(Object.values(dataEmployement));
    };
    fetchData();
  }, [dataEmployement]);

  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          dataEmployement?.EmploymentHistory[0]?.formUID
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
  }, [dataEmployement, refreshRemarks]);

  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  const galleriaRef = useRef(null);
  const [images, setImages] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showEdit, setShowEdit] = useState(false);
  const openPreview = async (fileUrl, name, type, formUID) => {
    const isPdf =
      type === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");
    const url = await getFileByCandidateID(
      selectedCandidate,
      "EmploymentDetails",
      formUID,
      fileUrl
    );
    const items = [
      {
        itemImageSrc: url,
        thumbnailImageSrc: url,
        alt: name,
        title: name,
        isPdf: isPdf,
      },
    ];
    setImages(items);
    // ⛳ IMPORTANT: open via ref AFTER images are set
    setTimeout(() => {
      if (galleriaRef.current) {
        galleriaRef.current.show();
      }
    }, 10);
  };
  const handleDownload = async (fileUrl, name, type, formUID) => {
    try {
      fileUrl = await getFileByCandidateID(
        selectedCandidate,
        "EmploymentDetails",
        formUID,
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
  return (
    <>
      <div className="card">
        <CardHeader
          onRemarksUpdated={handleRefresh}
          selectedCandidate={selectedCandidate}
          formUID={dataEmployement?.EmploymentHistory?.[0]?.formUID || ""}
          formName={dataEmployement?.EmploymentHistory?.[0]?.formName}
          title="Work Details"
          status={dataEmployement?.EmploymentHistory?.[0]?.status}
          toast={toast}
        />
        <div className="card-body education-card-body">
          {/* Render dynamic accordions */}
          <div className="accordion" id="employeeAccordion">
            {(workExperienceData || []).map((companyArray, i) =>
              (companyArray || []).map((company, index) => {
                const documentsWithTypes = (company.documents || []).map(
                  (doc) => ({
                    ...doc,
                    isPdf:
                      doc.type === "application/pdf" ||
                      (doc.imageUrl && !doc.imageUrl),
                  })
                );
                return (
                  <AccordionEmp
                    key={company.EntryId}
                    id={company.EntryId}
                    company={{
                      title: company?.Employer,
                      position: company?.Position,
                      startDate: formatDate(company?.StartDate),
                      endDate: formatDate(company?.EndDate),
                    }}
                    defaultOpen={index === 0}
                  >
                    <div className="row">
                      <div className="col-md-12 pb-2">
                        <strong className="detail-value text-start fw-bold">
                          References
                        </strong>
                      </div>
                      {company.Reference1 && (
                        <WorkExpRowRef
                          name={company?.Reference1?.FullName}
                          mobile={company?.Reference1?.ContactNumber}
                          email={company?.Reference1?.Email}
                          position={company?.Reference1?.Designation}
                        />
                      )}
                      {company.Reference2 && (
                        <WorkExpRowRef
                          name={company?.Reference2?.FullName}
                          mobile={company?.Reference2?.ContactNumber}
                          email={company?.Reference2?.Email}
                          position={company?.Reference2?.Designation}
                        />
                      )}
                      <div className="col-md-12 pt-3">
                        <strong className="detail-value text-start fw-bold">
                          Relieving/ Experience Letter
                        </strong>
                      </div>
                      {documentsWithTypes.map((doc, idx) => (
                        <div
                          key={`${company.EntryId}-doc-${idx}`}
                          className="col-md-12"
                        >
                          <DocumentEdu
                            file={{
                              name: doc.name,
                              size: doc.size,
                              isPdf: doc.isPdf,
                            }}
                            imageUrl={doc.imageUrl}
                            pdfUrl={doc.pdfUrl}
                            onDownLoad={() =>
                              handleDownload(
                                doc.imageUrl,
                                doc.name,
                                doc.isPdf ? "application/pdf" : "image",
                                company?.formUID
                              )
                            }
                            onView={() =>
                              openPreview(
                                doc.pdfUrl || doc.imageUrl,
                                doc.name,
                                "",
                                company?.formUID
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </AccordionEmp>
                );
              })
            )}
          </div>
          {commentHistory.length > 0 && (
            <div className="row hr-remarks border-top mt-4">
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
};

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
        <EditPopup
          selectedCandidate={selectedCandidate}
          formUID={formUID}
          formName={formName}
          visible={showEdit}
          onRemarksUpdated={onRemarksUpdated}
          onHide={() => setShowEdit(false)}
          title="Work Details"
          toast={toast}
        />
      </div>
    </div>
  );
};

// Work Experience Row Component
const WorkExpRowRef = ({ name, mobile, email, position }) => (
  <div className="col-12 col-md-auto mb-2 mb-md-0 emp-refrence">
    <div className="border rounded hover-effect cursor-pointer">
      <div className="row justify-content-between mx-0">
        <div className="col py-2">
          <strong className="detail-value text-start fw-bold">
            {name || "N/A"}
          </strong>
          <div className="detail-label">{position || "N/A"}</div>
        </div>
        <div className="col py-2 d-flex flex-column">
          <strong className="detail-value text-start">
            <i className="bi bi-telephone-fill me-2"></i>
            {mobile || "N/A"}
          </strong>
          <strong className="detail-value text-start">
            <i className="bi bi-envelope-fill me-2"></i>
            {email || "N/A"}
          </strong>
        </div>
      </div>
    </div>
  </div>
);

export default WorkExpModal;
