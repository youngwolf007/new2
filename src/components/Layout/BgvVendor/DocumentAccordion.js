import React from "react";

export default function DocumentAccordion({ id, title, children, defaultOpen }) {
    return (
        <div className="accordion-item doc-accordion">
            <h2 className="accordion-header" id={`heading-${id}`}>
                <button
                    className={`accordion-button ${!defaultOpen ? "collapsed" : ""}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#collapse-${id}`}
                    aria-expanded={defaultOpen ? "true" : "false"}
                    aria-controls={`collapse-${id}`}
                >
                    <div className="d-flex justify-content-between w-100">
                        <span> {title}</span>
                        <span className="ms-auto small d-flex align-items-center me-3">
                            Status:  <span className="ms-2 text-success fw-bold ">
                                <i className="pi pi-check-circle me-1"></i> <span>Verified</span>
                            </span>
                        </span>
                    </div>
                </button>
            </h2>
            <div
                id={`collapse-${id}`}
                className={`accordion-collapse collapse ${defaultOpen ? "show" : ""}`}
                aria-labelledby={`heading-${id}`}
                data-bs-parent="#employeeAccordion"
            >
                <div className="accordion-body">{children}</div>
            </div>
        </div>
    );
}