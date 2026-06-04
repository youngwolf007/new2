
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import React, { useState } from "react";

export default function DocumentSection({ title, status, details = [], documents = [] }) {
    const [showMore, setShowMore] = useState(false);

    // Group documents by label/number if available
    const groupedDocs = {};
    documents.forEach(doc => {
        const key = doc.label || doc.groupWith || doc.id;
        if (!groupedDocs[key]) groupedDocs[key] = { label: doc.label, number: doc.number, files: [] };
        groupedDocs[key].files.push(doc);
    });

    // For personal details: limit 10, then show more
    const detailsToShow = showMore ? details : details.slice(0, 10);

    return (
        <div className="document-section">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold">{title}</h6>
            </div>

            {/* Personal Details Grid */}
            {details.length > 0 && (
                <div className="row g-2 mb-3">
                    {detailsToShow.map((item, idx) => (
                        <div key={idx} className="col-md-2">
                            <div className="detail-item">
                                <span className="detail-label fw-bold d-block">{item.label}</span>
                                <span className="detail-value">{item.value}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Show More Button (centered) */}
            {details.length > 10 && (
                <div className="text-center mb-3">
                    <button
                        className="btn btn-link p-0 show-more-btn"
                        onClick={() => setShowMore(!showMore)}
                    >
                        {showMore ? <span className="d-flex align-item-center"><i className="pi pi-angle-up me-1"></i> <span>Show Less</span></span> : <span className="d-flex align-item-center"><i className="pi pi-angle-down me-1"></i> <span>Show More</span></span>}
                    </button>
                </div>
            )}

            {/* Documents with number + files */}
            {Object.keys(groupedDocs).map((key, idx) => {
                const group = groupedDocs[key];
                return (
                    <div key={idx} className="mb-3">
                        {group.number && (
                            <div className="d-flex flex-column">
                                <div className="doc-label mb-1">
                                    {group.label}: <span className="fw-bold">{group.number}</span>
                                </div>
                            </div>
                        )}

                        {group.files.map(file => (
                            <div
                                key={file.id}
                                className="doc-item row align-items-center justify-content-between p-2 rounded mb-2 g-0"
                            >
                                <div className="col-auto">
                                    {/* Left side - checkbox + name */}
                                    <div className="d-flex align-items-center justify-content-start">
                                        {/* <input type="checkbox" className="form-check-input me-2" /> */}
                                        <span className="image-default me-2">
                                            <i className="pi pi-image"></i></span>
                                        <div className="d-flex flex-column doc-name">
                                            <span >{file.name}</span>
                                            <small className="text-muted">({file.size})</small>
                                        </div>
                                    </div>
                                </div>
                                <div className="col text-end">
                                    {/* Right side actions */}
                                    <div className="row justify-content-between align-items-center gx-2">
                                        <div className="col text-end">
                                            {file.remarks !== ""
                                                ? <small className="text-muted">Rejected not approved. Photo not clear</small>
                                                : ""
                                            }
                                        </div>
                                        {/* Status or Action Buttons */}
                                        {file.status ? (
                                            <div className="col-sm-3">
                                                <Tag severity={`${file.status.toLowerCase() === "approved"
                                                    ? "success"
                                                    : file.status.toLowerCase() === "rejected"
                                                        ? "danger"
                                                        : "success"
                                                    }`} value={file.status}></Tag>
                                            </div>
                                        ) : (
                                            <div className="col-sm-3">
                                                <button className="btn btn-sm btn-success me-2">Approve</button>
                                                <button className="btn btn-sm btn-danger">Reject</button>
                                            </div>
                                        )}
                                        <div className="col-auto">
                                            <Button size="small" outlined icon="pi pi-eye" className="me-2" />
                                            <Button size="small" outlined icon="pi pi-download " />
                                        </div>

                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );
}