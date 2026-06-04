import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
export default function DocumentPassport({ label, file, imageUrl, pdfUrl, onView, selectedCandidate, formUID }) {
    const fileUrl = pdfUrl || imageUrl;
    const isPdf = file?.isPdf || (!imageUrl && pdfUrl) || (fileUrl && fileUrl.toLowerCase().endsWith('.pdf'));

    const handleDownload = async () => {
        try {
            const urlfull = await getFileByCandidateID(selectedCandidate, "PassportDetails", formUID, fileUrl);
            const response = await fetch(urlfull);
            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = file?.name || "document";

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed", error);
        }
    };
    return (
        <div className="mt-2">
            <div className="doc-box">
                <div>
                    <div className="doc-name">{file?.name || 'No file'}</div>
                    <div className="doc-size">{file?.size || '0 KB'}</div>
                </div>

                <div className="doc-actions">
                    <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => onView(fileUrl, file?.name || 'Document', isPdf ? 'application/pdf' : 'image')}
                    >
                        <i className="bi bi-eye"></i>
                    </button>

                    <button className="btn btn-outline-primary btn-sm" onClick={handleDownload}>
                        <i className="bi bi-download"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}
