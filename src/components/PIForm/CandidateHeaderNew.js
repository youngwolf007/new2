import React from "react";

export default function CandidateHeaderNew({
    employee = {
        fullName: "Karan Kumar",
        email: "karan.kumar@samsung.com",
        contact: "9858585988",
        workLocation: "Gurugram",
        designation: "Manager",
        jobTitle: "Senior .Net Developer",
        status: "Initiated",
        documentType: "pre"
    },
    stats = { all: 50, total: 8, accepted: 42, rejected: 5, pending: 8, pending_submission: 8 },
    role = "candidate",
    onFilterChange,
    activeFilter = "all",
    disableFilterChange = false
}) {
    const handleFilterClick = (filter) => {
        if (!disableFilterChange && onFilterChange) {
            onFilterChange(filter);
        }
    };

    // Define common props for stat elements
    const getStatProps = (filterValue, titleText) => {
        const props = {};
        if (!disableFilterChange) {
            props.onClick = () => handleFilterClick(filterValue);
            props.title = titleText;
            props.className = "d-flex align-items-center gap-2 cursor-pointer";
        } else {
            props.className = "d-flex align-items-center gap-2";
        }
        return props;
    };

    return (
        <div className="employee-docs__header row justify-content-between align-items-center">
            <div className="col-12 col-lg-6 mb-3 mb-lg-0">
                <div className="employee-docs__person row">
                    <div className="col-12 col-sm-6 col-md-4 mb-2 mb-md-0">
                        <div><small className="text-muted">{employee?.fullName}</small></div>
                        <div><small className="text-muted">{employee?.workLocation}</small></div>
                        <small className="text-muted">{employee?.jobTitle}</small>
                    </div>
                    <div className="col-12 col-sm-6 col-md-4">
                        <div> <small className="text-muted">{employee?.contact}</small></div>
                        <div><small className="text-muted"> {employee?.email}</small></div>
                        {employee?.documentType === "post" && <small className="text-muted">{employee?.designation}</small>}
                    </div>
                </div>
            </div>
            <div className="col-12 col-lg-6">
                <div className="employee-docs__stats d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-3 gap-sm-4 justify-content-lg-end">
                    {role === 'candidate' && (
                        <div {...getStatProps('none', "Show all forms")}>
                            <div className="stat circle-info">
                                <i className="pi pi-file" />
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Total forms:</span>
                                <span style={{ fontSize: '0.9rem' }}>{String(stats?.all).padStart(2, "0")}</span>
                            </div>
                        </div>
                    )}
                    <div {...getStatProps('all', "Show all submitted forms")}>
                        <div className="stat circle-info">
                            <i className="pi pi-file" />
                        </div>
                        <div className="d-flex align-items-center gap-1">
                            <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Forms submitted:</span>
                            <span style={{ fontSize: '0.9rem' }}>{String(stats?.total).padStart(2, "0")}</span>
                        </div>
                    </div>

                    {!!stats.accepted && (
                        <div {...getStatProps('accepted', "Show accepted forms")}>
                            <div className="stat circle-success">
                                <i className="pi pi-check-circle" />
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Accepted:</span>
                                <span style={{ fontSize: '0.9rem' }}>{String(stats?.accepted).padStart(2, "0")}</span>
                            </div>
                        </div>
                    )}

                    {!!stats.rejected && (
                        <div {...getStatProps('rejected', "Show rejected forms")}>
                            <div className="stat circle-rejected">
                                <i className="pi pi-times-circle" />
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Rejected:</span>
                                <span style={{ fontSize: '0.9rem' }}>{String(stats?.rejected).padStart(2, "0")}</span>
                            </div>
                        </div>
                    )}
                    {/* Show Pending Submission for candidate when employee.status is Pending or Initiated, otherwise show Pending */}
                    {role === "candidate" && (employee?.status === "Pending" || employee?.status === 'Initiated') ? (
                        <div {...getStatProps('pending_submission', "Show pending submission forms")}>
                            <div className="stat circle-warning">
                                <i className="pi pi-clock" />
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Pending:</span>
                                <span style={{ fontSize: '0.9rem' }}>{String(stats?.pending_submission).padStart(2, "0")}</span>
                            </div>
                        </div>) : (
                        <div {...getStatProps('pending', "Show pending forms")}>
                            <div className="stat circle-warning">
                                <i className="pi pi-clock" />
                            </div>
                            <div className="d-flex align-items-center gap-1">
                                <span className="label text-muted" style={{ fontSize: '0.9rem' }}>Pending:</span>
                                <span style={{ fontSize: '0.9rem' }}>{String(stats?.pending).padStart(2, "0")}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}