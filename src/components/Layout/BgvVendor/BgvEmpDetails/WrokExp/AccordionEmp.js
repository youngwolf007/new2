import React, { useState } from "react";
// import EditPopup from "../EditPopup"; // Keeping your existing import

export default function AccordionEmp({ id, company, children, defaultOpen }) {
  const [isOpen, setIsOpen] = useState(defaultOpen || false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    // Add 'active-border' class dynamically based on state
    <div
      className={`accordion-item doc-accordion ${
        isOpen ? "active-border" : ""
      }`}
    >
      <h2 className="accordion-header" id={`heading-${id}`}>
        <button
          className={`accordion-button ${!isOpen ? "collapsed" : ""}`}
          type="button"
          // Using onClick to handle state manually, or keep data-bs-toggle if using pure Bootstrap JS
          onClick={toggleAccordion}
          aria-expanded={isOpen ? "true" : "false"}
          aria-controls={`collapse-${id}`}
        >
          <div className="row justify-content-between w-100 align-items-center">
            <WorkExpRow label="Organization Name" value={company?.title} />
            <WorkExpRow label="Position" value={company?.position} />
            <WorkExpRow label="Start Date" value={company?.startDate} />
            <WorkExpRow label="End Date" value={company?.endDate} />
          </div>
        </button>
      </h2>
      <div
        id={`collapse-${id}`}
        className={`accordion-collapse collapse ${isOpen ? "show" : ""}`}
        aria-labelledby={`heading-${id}`}
        data-bs-parent="#employeeAccordion"
      >
        <div className="accordion-body">{children}</div>
      </div>
    </div>
  );
}

const WorkExpRow = ({ label, value }) => (
  <div className="col-md-3 col-6">
    <strong className="detail-value text-start fw-bold">
      {value || "N/A"}
    </strong>
    <div className="detail-label">{label}</div>
  </div>
);
