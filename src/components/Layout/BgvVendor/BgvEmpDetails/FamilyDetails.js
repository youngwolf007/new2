import { useState, useEffect } from "react";
import EditButton from "../../../common/EditButton";
import EditPopup from "./EditPopup";
import RemarksRow from "./RemarksRow";
import { getCommentHistoryData } from "../../../../services/piForm/piFormService";
export default function FamilyDetails({
  data,
  selectedCandidate,
  dataContact,
  toast,
  refreshRemarks,
  handleRefresh,
}) {
  // State to track if "Show More" is clicked
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);

  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          data?.formUID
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
  }, [data, refreshRemarks]);
  // Show only 1 row if not expanded, otherwise show all
  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);

  return (
    <div className="card">
      <CardHeader
        onRemarksUpdated={handleRefresh}
        title="Family Details"
        status={data?.status}
        selectedCandidate={selectedCandidate}
        formUID={data?.formUID}
        formName={data?.formName}
        toast={toast}
      />

      <div className="card-body">
        <div className="row align-items-top">
          <div className="col-md-6 pe-md-5 px-4 detail-row-data">
            <DetailRow
              label={data?.FamilyMembers?.[0]?.Relation}
              value={data?.FamilyMembers?.[0]?.Name}
            />
            <DetailRow
              label={data?.FamilyMembers?.[1]?.Relation}
              value={data?.FamilyMembers?.[1]?.Name}
            />
            <DetailRow label="Marital Status" value={data?.MaritalStatus} />

            {data?.MaritalStatus != 'Single' && (
              <DetailRow
                label={data?.FamilyMembers?.[2]?.Relation}
                value={data?.FamilyMembers?.[2]?.Name}
              />
            )}
            {data?.MaritalStatus != 'Single' && (
              <DetailRow
                label="Marriage Date"
                value={data?.MarriageDate?.split("T")[0]}
              />
            )}
          </div>
          <div className="col-md-6  detail-row-data">
            <div className="card other-details rounded-0">
              <h6 className="card-header rounded-0">In Case of Emergency</h6>
              <div className="card-body px-1 py-0">
                <div className="px-2">
                  <DetailRow label="Email" value={dataContact?.EmailAddress} />
                  <DetailRow
                    label="Contact Name"
                    value={dataContact?.EmergencyContactName}
                  />
                  <DetailRow
                    label="Relationship"
                    value={dataContact?.EmergencyContactRelationship}
                  />
                  <DetailRow
                    label="Mobile No."
                    value={dataContact?.EmergencyContactMobile}
                  />
                </div>
              </div>
            </div>
          </div>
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
}

const CardHeader = ({
  onRemarksUpdated,
  title,
  status,
  selectedCandidate,
  formUID,
  formName,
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
          title="Family Details"
          toast={toast}
        />
      </div>
    </div>
  );
};

const DetailRow = ({ label, value }) => (
  <div className="row border-bottom">
    <div className="col-6 my-1">
      <span className="label">{label}</span>
    </div>
    <div className="col-6  my-1 text-end">
      <span className="value">{value}</span>
    </div>
  </div>
);
