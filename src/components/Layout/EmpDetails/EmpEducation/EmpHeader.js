import React from "react";
import { useEffect, useState } from "react";
import Section from "../../../PIForm/Section";

export default function EmpHeader({
  onCandidateBack,
  formData,
  employee = {
    name: "Karan Kumar",
    email: "karan.kumar@samsung.com",
    phone: "9858585988",
    id: "6753154",
    date: "08-June-2025",
  },
  stats = { total: 50, verified: 42, pending: 8 },
}) {
  const getFormCounts = (formData) => {
    let totalForms = 0;
    let pending = 0;
    let accepted = 0;
    let rejected = 0;

    if (!Array.isArray(formData))
      return { totalForms, pending, accepted, rejected };

    formData.forEach((section) => {
      if (!Array.isArray(section.subForms)) return;

      section.subForms.forEach((form) => {
        totalForms++;

        if (form.status === "Pending") pending++;
        else if (form.status === "Accepted") accepted++;
        else if (form.status === "Rejected") rejected++;
      });
    });

    return { totalForms, pending, accepted, rejected };
  };

  const result = getFormCounts(formData);

  return (
    <div className="employee-docs__header ">
      <div className="row justify-content-between align-items-center">
        <div className="col-sm-6">
          <button
            type="button"
            class="btn btn-dark rounded-1"
            onClick={onCandidateBack}
          >
            Back
          </button>
        </div>
        <div className="col-sm-6 text-end mt-2 mt-md-0">
          <div className="employee-docs__stats row align-items-center gap-4 justify-content-end">
            <div className="col-md-auto col-12 d-flex align-items-center">
              <div className="stat circle-info">
                <i className="pi pi-file" />
              </div>
              <div className="d-flex align-items-center">
                <span className="label-head">Total Documents : </span>
                <span className="value-head">
                  {" "}
                  {String(result?.totalForms).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="col-md-auto col-12 d-flex align-items-center">
              <div className="stat circle-success">
                <i className="pi pi-check-circle" />
              </div>
              <div className="d-flex align-items-center">
                <span className="label-head">Verified : </span>
                <span className="value-head">
                  {String(result.accepted).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="col-md-auto col-12 d-flex align-items-center">
              <div className="stat circle-warning">
                <i className="pi pi-clock " />
              </div>
              <div className="d-flex align-items-center">
                <span className="label-head">Pending : </span>
                <span className="value-head">
                  {String(result?.pending).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
