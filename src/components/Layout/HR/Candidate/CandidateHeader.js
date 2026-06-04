import React from "react";

export default function EmployeeHeader({
    stats = { total: 50, verified: 42, pending: 8 }, data
}) {
  
    return (
        <div className="employee-docs__header row justify-content-between align-items-center">
            <div className="col-sm-6">
                <div className="employee-docs__person row">
                    <div className="col-sm-6">
                        <div>{data.fullName}</div>
                        <div >{data.email}</div>
                        <div >{data.contact}</div>
                    </div>
                    <div className="col-sm-6">
                        <div >{data.jobTitle}</div>
                        <div >{data.designation}</div>
                        <div >{data.workLocation}</div>
                    </div>
                </div>
            </div>
            <div className="col-sm-6 text-end">
                <div className="employee-docs__stats d-flex align-items-center gap-4 justify-content-end">
                    <div className="d-flex align-items-center">
                        <div className="stat circle-info">
                            <i className="pi pi-file" />
                        </div>
                        <div className="d-flex align-items-center">
                            <span className="label fs-6 text-muted">Total Documents : </span>
                            <span className="fs-6">{stats.total}</span>
                        </div>
                    </div>

                    <div className="d-flex align-items-center">
                        <div className="stat circle-success">
                            <i className="pi pi-check-circle" />
                        </div>
                        <div className="d-flex align-items-center">
                            <span className="label fs-6 text-muted">Verified : </span>
                            <span className="fs-6">{stats.verified}</span>
                        </div>
                    </div>

                    <div className="d-flex align-items-center">
                        <div className="stat circle-warning">
                            <i className="pi pi-clock " />
                        </div>
                        <div className="d-flex align-items-center">
                            <span className="label fs-6 text-muted">Pending : </span>
                            <span className="fs-6">{String(stats.pending).padStart(2, "0")}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}