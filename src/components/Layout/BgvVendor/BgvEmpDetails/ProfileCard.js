import { useState, useEffect } from "react";
import { Avatar } from "primereact/avatar";
import EditButton from "../../../common/EditButton";
import EditPopup from "./EditPopup";
import { Chip } from "primereact/chip";
import RemarksRow from "./RemarksRow";
import { getCommentHistoryData } from "../../../../services/piForm/piFormService";

export default function ProfileCard({
  data,
  resDetails,
  candidateImage,
  selectedCandidate,
  onFormVerify,
  toast,
  canData,
  refreshRemarks,
  handleRefresh,
}) {
  const [addressType, setAddressType] = useState("present");
  const [showEdit, setShowEdit] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [commentHistory, setCommentHistory] = useState([]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    // Keep only date part
    const onlyDate = dateStr.split("T")[0]; // "1984-10-27"
    const [yyyy, mm, dd] = onlyDate.split("-");
    return `${dd}/${mm}/${yyyy}`;
  };

  useEffect(() => {
    const getHistoryCommentData = async () => {
      try {
        const dataHistory = await getCommentHistoryData(
          selectedCandidate,
          data.formUID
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

  const visibleRemarks = isExpanded
    ? commentHistory
    : commentHistory.slice(0, 1);
  const statusStyles = {
    Accepted: "verified badge-btn",
    Rejected: "rejected badge-btn",
    Pending: "inProgress badge-btn",
  };

  return (
    <div className="card profile-card h-100">
      {/* Dark strip */}
      <div className="profile-strip"></div>
      {/* Edit Icon */}
      {data?.status && data?.status !== "Accepted" && (
        <EditButton onClick={() => setShowEdit(true)} className="edit-card" />
      )}
      <span className={statusStyles[data?.status] || "inProgress badge-btn"}>
        {data?.status}
      </span>
      {/* <span
        className={`${
          data.status === "In-Progress"
            ? "inProgress badge-btn"
            : "verified badge-btn"
        }`}
      >
        {data.status}
      </span> */}
      {/* Avatar */}
      <div className="avatar-wrap">
        <Avatar
          icon="pi pi-user"
          size="xlarge"
          shape="circle"
          className="width-avatar"
          image={candidateImage}
        />
      </div>

      <div className="profile-body text-center mt-2">
        <div className="profile-name">
          {data?.FullName}{" "}
          <span>
            <small>(as per Aadhar)</small>
          </span>
        </div>

        <div className="profile-meta">
          <Chip label={canData?.jobTitle} icon="pi pi-circle-fill" />
          <Chip label={canData?.designation} icon="pi pi-circle-fill" />
        </div>
      </div>

      <div className="info-section">
        <SectionTitle title="Basic information" />
        <InfoRow label="Mobile No." value={canData?.contact} />
        <InfoRow label="Email Address" value={canData?.email} />
        <InfoRow label="Gender" value={data?.Gender} />
        <InfoRow label="Birthday (DD/MM/YY)" value={formatDate(data?.Dob)} />
        <InfoRow label="Nationality" value={data?.Nationality} />
        <InfoRow label="Blood Group" value={data?.BloodGroup} />
        <InfoRow label="Religion" value={data?.Religion} />
        <InfoRow label="Place of Birth" value={data?.PlaceOfBirth} />
        <InfoRow label="Hobbies / Interests" value={data?.Hobbies} />

        <SectionTitle title="Resident Information" />

        {/* existing profile UI above */}

        <div className="address-tabs px-3 mb-2">
          <span
            className={addressType === "present" ? "active" : ""}
            onClick={() => setAddressType("present")}
          >
            Present Address
          </span>
          <span
            className={addressType === "permanent" ? "active" : ""}
            onClick={() => setAddressType("permanent")}
          >
            Permanent Address
          </span>
        </div>

        {addressType === "present" && (
          <>
            <InfoRow
              label="Flat No. / House No."
              value={resDetails?.PresentAddress?.FlatNo}
            />
            <InfoRow
              label="Address 1"
              value={resDetails?.PresentAddress?.AddressLine1}
            />
            <InfoRow
              label="Address 2"
              value={resDetails?.PresentAddress?.AddressLine2}
            />
            <InfoRow label="City" value={resDetails?.PresentAddress?.City} />
            <InfoRow label="State" value={resDetails?.PresentAddress?.State} />
            <InfoRow
              label="Nearest Landmark"
              value={resDetails?.PresentAddress?.Landmark}
            />
            <InfoRow
              label="Pin Code"
              value={resDetails?.PresentAddress?.PinCode}
            />
            <InfoRow
              label="Country"
              value={resDetails?.PresentAddress?.Country}
            />
            <InfoRow
              label="Residing Since"
              value={resDetails?.PresentAddress?.ResidingSinceYear}
            />
          </>
        )}

        {addressType === "permanent" && (
          <>
            <InfoRow
              label="Flat No. / House No."
              value={resDetails?.PermanentAddress?.FlatNo}
            />
            <InfoRow
              label="Address 1"
              value={resDetails?.PermanentAddress?.AddressLine1}
            />
            <InfoRow
              label="Address 2"
              value={resDetails?.PermanentAddress?.AddressLine2}
            />
            <InfoRow label="City" value={resDetails?.PermanentAddress?.City} />
            <InfoRow
              label="State"
              value={resDetails?.PermanentAddress?.State}
            />
            <InfoRow
              label="Nearest Landmark"
              value={resDetails?.PermanentAddress?.Landmark}
            />
            <InfoRow
              label="Pin Code"
              value={resDetails?.PermanentAddress?.PinCode}
            />
            <InfoRow
              label="Country"
              value={resDetails?.PermanentAddress?.Country}
            />
            <InfoRow
              label="Residing Since"
              value={resDetails?.PermanentAddress?.ResidingSinceYear}
            />
          </>
        )}

        {commentHistory.length > 0 && (
          <div className="row hr-remarks border-top my-4 mx-0">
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
        {/* Edit icon click */}
        {data?.status && data?.status !== "Accepted" && (
          <EditButton onClick={() => setShowEdit(true)} className="edit-card" />
        )}

        <EditPopup
          selectedCandidate={selectedCandidate}
          formUID={data?.formUID}
          formName={data?.formName}
          visible={showEdit}
          onRemarksUpdated={handleRefresh}
          onHide={() => setShowEdit(false)}
          title="Profile Details"
          toast={toast}
        />
      </div>
    </div>
  );
}

const InfoRow = ({ label, value }) => (
  <div className="info-row">
    <span className="label ps-3">{label}</span>
    <span className="value pe-3">{value}</span>
  </div>
);

const SectionTitle = ({ title }) => (
  <div className="section-title ps-3">{title}</div>
);
