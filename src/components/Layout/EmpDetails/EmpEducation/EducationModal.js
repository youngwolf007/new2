import React from "react";
import { useState, useEffect } from "react";
import EditButton from "../../../common/EditButton";
import EditPopup from "../EditPopup";
import "../css/EducationModal.css";
import CardEducation from "./CardEducation";
import { data } from "jquery";
import { set } from "../../../../utils/tokenUtils";
import { getCommentHistoryData } from "../../../../services/piForm/piFormService";
import RemarksRow from "../RemarksRow";
const EducationModal = ({
  dataEducation,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);
  const [activeTab, setActiveTab] = useState("");

  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          dataEducation?.EducationHistory[0]?.formUID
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
  }, [dataEducation, refreshRemarks]);

  // Show only 1 row if not expanded, otherwise show all
  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);

  const tabs = React.useMemo(() => {
    if (!Array.isArray(dataEducation?.EducationHistory)) return [];
    const uniqueDegree = [
      ...new Set(dataEducation?.EducationHistory?.map((d) => d.Degree)),
    ];
    return uniqueDegree.map((Degree) => ({
      id: Degree.toLowerCase(),
      label: Degree,
    }));
  }, [dataEducation]);

  React.useEffect(() => {
    if (tabs.length > 0 && !activeTab) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs]);

  return (
    <div className="card">
      <CardHeader
        onRemarksUpdated={handleRefresh}
        selectedCandidate={selectedCandidate}
        formUID={dataEducation?.EducationHistory?.[0]?.formUID || ""}
        formName={dataEducation?.EducationHistory?.[0]?.formName || ""}
        toast={toast}
        title="Education Details"
        status={dataEducation?.EducationHistory?.[0]?.status}
      />
      <div className="card-body education-card-body">
        <div className="emp-capsule-tabs-container">
          <div className="emp-capsule-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`emp-capsule-tab ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="emp-capsule-tab-content">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`emp-tab-pane ${
                  activeTab === tab.id ? "active" : ""
                }`}
                style={{ display: activeTab === tab.id ? "block" : "none" }}
              >
                <CardEducation
                  selectedCandidate={selectedCandidate}
                  education={
                    dataEducation?.EducationHistory?.find(
                      (item) => item.Degree.toLowerCase() === tab.id
                    ) ?? null
                  }
                />
              </div>
            ))}
          </div>
        </div>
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
                  refreshRemarks={refreshRemarks}
                />
              ))}
              {/* Show More / Show Less Link */}
              {commentHistory.length > 1 && (
                <div className="row mt-1">
                  <div className="col-12 text-end">
                    <span
                      className="text-primary"
                      style={{ cursor: "pointer", textDecoration: "underline" }}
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
  );
};

const CardHeader = ({
  onRemarksUpdated,
  selectedCandidate,
  formUID,
  formName,
  toast,
  title,
  status,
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
          title="Education Details"
          toast={toast}
        />
      </div>
    </div>
  );
};
export default EducationModal;
