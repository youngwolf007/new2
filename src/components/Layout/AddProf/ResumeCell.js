import React, { useRef } from "react";
import { DownloadResume } from "../../../services/profile/profileServices";

export const ResumeCell = ({ row, toastRef }) => {
    if (row.isLoading) {
        return <span className="text-muted"><i className="pi pi-spin pi-spinner"></i></span>;
    }
    const handleDownload = async () => {
        if (!row.resume) return;

        const result = await DownloadResume(row.resume);
        if (result == null) {
            toastRef?.current?.show({
                severity: "error",
                summary: "File not available",
                life: 2000,
            });
            return;
        }

        const url = window.URL.createObjectURL(result.blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = result.name || row.resume;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

    return (
        <button className="btn btn-outline-primary btn-sm" onClick={handleDownload}>
            <i className="pi pi-download me-1"></i> Download
        </button>
    );
};
