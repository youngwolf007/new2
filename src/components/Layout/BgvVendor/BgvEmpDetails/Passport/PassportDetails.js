import React from "react";
import { useState, useEffect } from "react";
import EditButton from "../../../../common/EditButton";
import EditPopup from "../EditPopup";
import "../css/EducationModal.css";
import RemarksRow from "../RemarksRow";
import CardPassport from "./CardPassport";
import { getCommentHistoryData } from "../../../../../services/piForm/piFormService";

const PassportDetails = ({
  dataPassport,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);
  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          dataPassport?.formUID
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
  }, [dataPassport, refreshRemarks]);

  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  return (
    <div className="card">
      {/* FIXED: Title changed to Passport Details */}
      <CardHeader
        onRemarksUpdated={handleRefresh}
        selectedCandidate={selectedCandidate}
        formUID={dataPassport?.formUID}
        formName="PassportDetails"
        title="Passport Details"
        status={dataPassport?.status}
        toast={toast}
      />
      <div className="card-body education-card-body">
        <div className="emp-capsule-tabs-container">
          <div className="emp-capsule-tab-content">
            {/* FIXED: Passing passportData prop */}
            <CardPassport
              passportData={dataPassport}
              selectedCandidate={selectedCandidate}
            />
          </div>
        </div>
        {commentHistory.length > 0 && (
          <div className="row hr-remarks border-top mt-3">
            <div className="col-md-12">
              <h5 className="title">HR Comments</h5>
            </div>
            <div className="col-md-12">
              {visibleRemarks.map((remark) => (
                <RemarksRow
                  key={remark?.formId}
                  reviewer={remark?.reviewedBy}
                  status={remark?.reviewedStatusName}
                  datetime={remark?.reviewedDate}
                  remarks={remark?.reviewerRemarks}
                />
              ))}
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
          title="Passport Details"
          toast={toast}
        />
      </div>
    </div>
  );
};

export default PassportDetails;
