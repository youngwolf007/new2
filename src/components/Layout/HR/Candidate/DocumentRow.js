import React from "react";

export default function DocumentSection({ title, status, details = [], documents = [] }) {
    // Group documents by label/number if available
    const groupedDocs = {};
    documents.forEach(doc => {
        const key = doc.label || doc.groupWith || doc.id;
        if (!groupedDocs[key]) groupedDocs[key] = { label: doc.label, number: doc.number, files: [] };
        groupedDocs[key].files.push(doc);
    });

    return (
        <div className="document-section">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold">{title}</h6>
                <span className="badge bg-success">Status: {status}</span>
            </div>

            {/* Personal Details */}
            {details.length > 0 && (
                <div className="details-grid mb-3">
                    {details.map((item, idx) => (
                        <div key={idx} className="detail-item">
                            <span className="detail-label">{item.label}:</span> {item.value}
                        </div>
                    ))}
                </div>
            )}

            {/* Documents with number + files */}
            {Object.keys(groupedDocs).map((key, idx) => {
                const group = groupedDocs[key];
                return (
                    <div key={idx} className="mb-3">
                        {group.number && (
                            <div className="doc-label fw-bold mb-1">
                                {group.label}: <span className="text-muted">{group.number}</span>
                            </div>
                        )}
                        {group.files.map(file => (
                            <div key={file.id} className="doc-item d-flex align-items-center justify-content-between p-2 rounded mb-2">
                                <div>
                                    <input type="checkbox" className="form-check-input me-2" />
                                    {file.name} <small className="text-muted">({file.size})</small>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <i className="pi pi-eye cursor-pointer"></i>
                                    <i className="pi pi-download cursor-pointer"></i>
                                    <span className="badge bg-success">{file.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );
}