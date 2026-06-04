import React, { useState, useRef, useEffect } from "react";
import { MultiSelect } from "primereact/multiselect";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { OverlayPanel } from "primereact/overlaypanel";
import CandTabl from "./CandTabl";

const CandResume = () => {
  const [name, setName] = useState("");
  return (
    <div className="container-fluid">
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end gx-2">
                <div className="col-md col-12  border-md-start">
                  <div className="input-group my-2 my-md-0">
                    <input
                      type="text"
                      className="form-control no-focus"
                      placeholder="Search by Job Code  |  Requisition Title  |  Job Title  |   Designation "
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row mt-3">
        <div className="col-sm-12">
          <CandTabl filterText={name} />
        </div>
      </div>
    </div>
  );
};

export default CandResume;