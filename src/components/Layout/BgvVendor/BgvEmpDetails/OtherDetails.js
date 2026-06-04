import { useState, useEffect } from "react";
import EditButton from "../../../common/EditButton";
import EditPopup from "./EditPopup";
import RemarksRow from "./RemarksRow";
import { getCommentHistoryData } from "../../../../services/piForm/piFormService";
export default function OtherDetails({
  dataOtherDetails,
  selectedCandidate,
  toast,
  refreshRemarks,
  handleRefresh,
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);
  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          dataOtherDetails?.formUID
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
  }, [dataOtherDetails]);

  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  return (
    <div className="card h-100">
      <CardHeader
        onRemarksUpdated={handleRefresh}
        selectedCandidate={selectedCandidate}
        formUID={dataOtherDetails?.formUID}
        formName="OtherDetails"
        title="Other Details"
        status={dataOtherDetails?.status}
        toast={toast}
      />

      <div className="card-body otherDetails">
        <table className="table table-sm table-striped border m-0">
          <thead>
            <tr>
              <th scope="col">Questions</th>
              <th scope="col">Answer</th>
              <th scope="col">Remarks</th>
            </tr>
          </thead>
          <tbody>
            <DetailRow
              question="Are you physically challenged ?"
              answer={dataOtherDetails?.IsPhysicallyChallenged ? "Yes" : "No"}
              remarks={dataOtherDetails?.PhysicallyChallengedDetails}
            />
            <DetailRow
              question="Are you involved in any criminal proceedings?"
              answer={dataOtherDetails?.HasCriminalProceedings ? "Yes" : "No"}
              remarks={dataOtherDetails?.CriminalProceedingsDetails}
            />
            {dataOtherDetails?.HasRelativeInCompany && (
              <DetailRow
                question="Relative Name"
                answer={dataOtherDetails?.RelativeName}
                remarks=""
              />
            )}
            {dataOtherDetails?.HasRelativeInCompany && (
              <DetailRow
                question="Relative Company ID"
                answer={dataOtherDetails?.RelativeCompanyId}
                remarks=""
              />
            )}

            <DetailRow
              question="Interviewed by us before?"
              answer={dataOtherDetails?.IsInterviewedBefore ? "Yes" : "No"}
              remarks=" "
            />
            {dataOtherDetails?.IsInterviewedBefore && (
              <DetailRow
                question="When Interview taken ?"
                answer={dataOtherDetails?.InterviewedBeforeWhen}
                remarks=""
              />
            )}
          </tbody>
        </table>

        {commentHistory.length > 0 && (
          <div className="row hr-remarks border-top mt-3">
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
          title="Other Details"
          toast={toast}
        />
      </div>
    </div>
  );
};
const DetailRow = ({ question, answer, remarks }) => (
  <tr className="detail-row">
    <td>{question}</td>
    <td>{answer}</td>
    <td>{remarks}</td>
  </tr>
);
