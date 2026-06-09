import React from "react";

export const ResumeCell = ({ row }) => {
    return (
        <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => {
                const link = document.createElement('a');
                link.href = `${process.env.PUBLIC_URL}/resumes/${row.resume}`;
                link.download = row.resume;
                link.click();
            }}
        >
            <i className="bi bi-download me-2"></i> Download
        </button>
    );
};
