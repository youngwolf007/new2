import { useRef, useState, useEffect } from "react";
import { Galleria } from "primereact/galleria";
import DocumentEdu from "./DocumentEdu";
import { getFileByCandidateID } from "../../../../../services/piForm/piFormService";
const CardEducation = ({ education, selectedCandidate }) => {
    const galleriaRef = useRef(null);
    const [images, setImages] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);

    const openPreview = async (fileUrl, name, type) => {
        try {
            const isPdf = type === 'application/pdf' || fileUrl.toLowerCase().endsWith('.pdf');
            const url = await getFileByCandidateID(selectedCandidate, "EducationDetails", education.formUID, fileUrl);
            const items = [
                {
                    itemImageSrc: url,
                    thumbnailImageSrc: fileUrl, // Ideally, generate a thumbnail for PDFs
                    alt: name,
                    title: name,
                    isPdf: isPdf
                }
            ];

            setImages(items);
            setTimeout(() => {
                if (galleriaRef.current) {
                    galleriaRef.current.show();
                }
            }, 10);
        }
        catch (err) {
            console.log(err);
        }

    };

    const handleDownload = async (fileUrl, name, type) => {
        try {
            fileUrl = await getFileByCandidateID(selectedCandidate, "EducationDetails", education.formUID, fileUrl);
            const response = await fetch(fileUrl);
            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = name || "document";

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed", error);
        }
    };

    if (!education) {
        return <div>No education data available</div>;
    }
    return (
        <>
            <div className="card h-100 card-education">
                <div className='card-body'>
                    <div className='row'>
                        <EducationRow label="University" value={education?.College} />
                        <EducationRow label="Degree" value={education?.Degree} />
                        <EducationRow label="Field of Study" value={education?.FieldOfStudy} />
                        <EducationRow label="Mode of Degree" value={education?.IsFullTime ? "Full Time" : "Part Time"} />
                        <EducationRow label="IsPursuing" value={education?.IsPursuing ? "Yes" : "No"} />
                        <EducationRow label="Start Date" value={education.StartDate.split("T")[0]} />
                        <EducationRow label="Percentage/CGPA" value={education?.Percentage} />
                        <EducationRow label="Degree Received" value={education?.DegreeReceived ? "Yes" : "No"} />
                        <EducationRow label="Year of Receipt" value={education?.YearOfReceipt} />
                    </div>
                    <div className='row'>
                        <div className='col-md-12'>
                            {education.documents && education.documents.map((doc, index) => {
                                const fileUrl = doc.pdfUrl || doc.imageUrl;
                                const isPdf = doc.type === 'application/pdf' || (doc.pdfUrl && !doc.imageUrl) || fileUrl.toLowerCase().endsWith('.pdf');
                                return (
                                    <DocumentEdu
                                        key={index}
                                        file={{
                                            name: doc.name,
                                            size: doc.size,
                                            isPdf: isPdf // Pass isPdf status to child
                                        }}
                                        imageUrl={doc.imageUrl}
                                        pdfUrl={doc.pdfUrl}
                                        onDownLoad={() => handleDownload(fileUrl, doc.name, isPdf ? 'application/pdf' : 'image')}
                                        onView={() => openPreview(fileUrl, doc.name, isPdf ? 'application/pdf' : 'image')}
                                    />
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
            {/* GALLERIA PREVIEW */}
            <Galleria
                ref={galleriaRef}
                value={images}
                activeIndex={activeIndex}
                onItemChange={(e) => setActiveIndex(e.index)}
                numVisible={1}
                circular
                fullScreen
                showItemNavigators
                showThumbnails={false}
                zoomInIcon="bi bi-zoom-in"
                zoomOutIcon="bi bi-zoom-out"
                style={{ zIndex: 9999 }}
                item={(item) => (
                    item.isPdf ? (
                        <iframe
                            src={item.itemImageSrc}
                            title={item.alt}
                            style={{
                                width: "70vw",
                                height: "100vh",
                                border: "none",
                                overflow: "auto",
                                pointerEvents: "auto"
                            }}
                        />
                    ) : (
                        <img
                            src={item.itemImageSrc}
                            alt={item.alt}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain"
                            }}
                        />
                    )
                )}
            />
        </>
    )
}
const EducationRow = ({ label, value }) => (
    <div className="col-md-3 mb-2">
        <strong className="detail-value text-start fw-bold">{value || 'N/A'}</strong>
        <div className="detail-label">{label}</div>
    </div>
);

export default CardEducation
