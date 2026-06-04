import React from "react";

const RemarksRow = ({
  reviewer,
  datetime,
  remarks,
  status,
  refreshRemarks,
}) => (
  <div className="row mt-2 mb-3">
    <div className="col-12">
      <div className="d-flex align-items-center justify-content-start column-gap-2">
        <img
          src={process.env.PUBLIC_URL + "/assets/img/user-icon.svg"}
          alt="logo"
        />
        <span className="reviewer-name">{reviewer}</span>
        <span className="text-muted review-date">{datetime}</span>
        <span
          className={`btn btn-sm btn-outline-${
            status == "Rejected" ? "danger" : "success"
          } rounded-5`}
        >
          {status}
        </span>
      </div>
    </div>
    <div className="col-12 text-start mt-2">
      <span className="value">{remarks}</span>
    </div>
  </div>
);

export default RemarksRow;
