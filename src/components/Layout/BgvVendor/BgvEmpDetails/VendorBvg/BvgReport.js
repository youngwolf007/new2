import { useRef, useState, useEffect } from "react";
import EditPopup from "../EditPopup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import BVGUploadModal from "./BVGUploadModal ";
import { Galleria } from "primereact/galleria";
import { getReportByCandidateID } from "../../../../../services/piForm/piFormService";
import UploadReports from "../../BgvProcess/UploadReports";

const BvgReport = ({ reportHistoryData, selectedCandidate, toast, handleRefreshBgvReport, BVGReportStatus }) => {
    const [visible, setVisible] = useState(false);
    const [data, setData] = useState([]);
    const [expandedRemarks, setExpandedRemarks] = useState({});
    const galleriaRef = useRef(null);
    const [images, setImages] = useState([]);
    const [activeIndex, setActiveIndex] = useState(0);
    useEffect(() => {
        if (reportHistoryData.result) {
            setData(reportHistoryData.result);
        }
    }, [reportHistoryData]);

    const toggleRemark = (idx) => setExpandedRemarks(prev => ({ ...prev, [idx]: !prev[idx] }));
    const openPreview = async (fileUrl, name, type) => {
        const url = await getReportByCandidateID(
            selectedCandidate,
            "BGVReports",
            fileUrl
        );
        const isPdf = type === "application/pdf" || fileUrl.toLowerCase().endsWith(".pdf");
        const items = [
            {
                itemImageSrc: url,
                thumbnailImageSrc: fileUrl,
                alt: name,
                title: name,
                isPdf: isPdf,
            },
        ];
        setImages(items);
        setTimeout(() => {
            if (galleriaRef.current) {
                galleriaRef.current.show();
            }
        }, 10);
    };
    const handleDownload = async (fileUrl) => {
        try {
            const urlfull = await getReportByCandidateID(selectedCandidate, "BGVReports", fileUrl);
            const response = await fetch(urlfull);
            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = fileUrl || "document";

            document.body.appendChild(link);
            link.click();

            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed", error);
        }
    };
    const handleSubmit = (formData) => {
        const entries = Array.isArray(formData) ? formData : [formData];
        setData(prev => [...prev, ...entries]);
        setVisible(false);
    };
    return (
        <>
            <div className="card">
                <div className="card-header custom-header">
                    <span>BVG Report</span>
                    <div className="header-actions">
                        {data.length > 0 && (
                            <>
                                {BVGReportStatus == "BGV Process" && (<Button
                                    label="Upload Report"
                                    className="bvg-upload-btn"
                                    onClick={() => setVisible(true)}
                                />)}
                                <span className={reportHistoryData?.result[0]?.status == "BGV Pass" ? 'verified' : 'rejected'}>{reportHistoryData?.result[0]?.status}</span>

                            </>
                        )}
                    </div>
                </div>
                <div className="card-body education-card-body">
                    {/* EMPTY STATE */}
                    {data.length === 0 && (
                        <div className="bvg-empty">
                            <img src={process.env.PUBLIC_URL + '/assets/img/noFile.svg'} className="bvg-empty-icon" />
                            <p className="bvg-empty-text">No file upload yet</p>
                            <Button
                                label="Upload Report"
                                className="bvg-upload-btn"
                                onClick={() => setVisible(true)}
                            />
                        </div>
                    )}
                    {/* TABLE */}
                    {data.length > 0 && (
                        <div className="bvg-table-wrapper">
                            <table className="table table-sm table-striped border m-0 bvg-table">
                                <thead>
                                    <tr>
                                        <th className=" ps-3">Org. Name</th><th>Submitted By</th>  <th>Submitted Date</th>
                                        <th>Remark</th>  <th>Status</th>  <th className="text-end pe-3"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((item, i) => (
                                        <tr key={i}>
                                            <td className=" ps-3">{item?.organizationName}</td>
                                            <td>{item?.submittedBy}</td>
                                            <td>{item?.sUbmittedDate.split("T")[0]}</td>
                                            <td className="bvg-remark pe-5">
                                                {item.commentDetails?.length > 100 && !expandedRemarks[i] ? `${item.commentDetails.slice(0, 100)}...`
                                                    : item?.commentDetails}   {item.commentDetails?.length > 100 && (
                                                        <button className="read-more-less-btn"
                                                            onClick={() => toggleRemark(i)}
                                                            style={{ marginLeft: '5px', background: 'none', border: 'none', color: 'blue', cursor: 'pointer' }}
                                                        >
                                                            {expandedRemarks[i] ? 'Read less' : 'Read more'}
                                                        </button>
                                                    )}
                                            </td>
                                            <td> <span className={`bvg-badge ${item?.status === "BGV Pass" ? "bvg-pass" : "bvg-fail"}`} >
                                                {item?.status}
                                            </span>
                                            </td>
                                            <td className="bvg-actions text-end pe-3">
                                                <div className="doc-actions">
                                                    <button
                                                        className="btn btn-outline-primary btn-sm"
                                                        onClick={() => openPreview(item?.reportName, item?.reportName || 'Document', 'application/pdf')}
                                                    >
                                                        <i className="bi bi-eye"></i>
                                                    </button>

                                                    <button className="btn btn-outline-primary btn-sm" onClick={() => handleDownload(item?.reportName)}>
                                                        <i className="bi bi-download"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {/* MODAL */}

                    <UploadReports
                        visible={visible}
                        onHide={() => setVisible(false)}
                        employeeData={selectedCandidate}
                        uploadType={true}
                        toast={toast}
                        handleRefresh={handleRefreshBgvReport}
                        selectedCandidate={selectedCandidate}

                    />
                </div>
            </div>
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
                item={(item) =>
                    item.isPdf ? (
                        <iframe
                            src={item.itemImageSrc}
                            title={item.alt}
                            style={{
                                width: "70vw",
                                height: "100vh",
                                border: "none",
                                overflow: "auto",
                                pointerEvents: "auto",
                            }}
                        />
                    ) : (
                        <img
                            src={item.itemImageSrc}
                            alt={item.alt}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                            }}
                        />
                    )
                }
            />
        </>
    );
};
export default BvgReport;
