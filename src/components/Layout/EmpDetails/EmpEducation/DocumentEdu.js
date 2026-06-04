export default function DocumentEdu({ label, file, imageUrl, pdfUrl,onDownLoad, onView }) {
    const fileUrl = pdfUrl || imageUrl;
    const isPdf = file?.isPdf || (!imageUrl && pdfUrl) || (fileUrl && fileUrl.toLowerCase().endsWith('.pdf'));

const getFileDisplayName = (fileName) => {
  const cleanName = fileName.trim();
   const match = cleanName.match(
    /^[0-9a-fA-F-]{36}_(.+)$/
  );
  return match ? match[1] : cleanName;
};
    return (
        <div className="mt-2">
            <div className="doc-box">
                <div>
                    <div className="doc-name">{getFileDisplayName(file?.name) || 'No file'}</div>
                    {/* <div className="doc-size">{file?.size || '0 KB'}</div> */}
                </div>

                <div className="doc-actions">
                    <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => onView(fileUrl, file?.name || 'Document', isPdf ? 'application/pdf' : 'image')}
                    >
                        <i className="bi bi-eye"></i>
                    </button>

                    <button className="btn btn-outline-primary btn-sm" 
                         onClick={() => onDownLoad(fileUrl, file?.name || 'Document', isPdf ? 'application/pdf' : 'image')}
                    >
                        <i className="bi bi-download"></i>
                    </button>
                </div>
            </div>
        </div>
    );
}
