import React, { useState, useEffect, useRef } from "react";
import { GetDropdown } from "../../../services/common/commonService";
import { Dropdown } from "primereact/dropdown";
import {
  GetProfile,
  GetProfileStatusDropdown,
} from "../../../services/profile/profileServices";
import { setProducts } from "../../../features/Profile/profileSlice";
import { OverlayPanel } from "primereact/overlaypanel";

export const AdvanceSearch = ({
  publicFilters,
  privateFilters,
  lockedPublicFilters,
  onApply,
  onClose,
}) => {
  const op = useRef(null);
  //drop down options
  const [statusOptions, setStatusOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);

  const [filterValues, setFilterValues] = useState({
    applicationCode: publicFilters.applicationCode || "",
    jobCode: publicFilters.jobCode || "",
    isBest: publicFilters.gender || "",
    experience: privateFilters.experience || "",
    relevantExperience: privateFilters.relevantExperience || "",
    rateCard: privateFilters.rateCard || "",
    noticePeriod: privateFilters.noticePeriod || "",
    status: privateFilters.status || "",
    location: privateFilters.location || "",
  });

  useEffect(() => {
    setFilterValues({ ...publicFilters, ...privateFilters });
  }, [publicFilters, privateFilters]);

  useEffect(() => {
    GetDropdown(["Location"]).then((data) => {
      if (data !== null) {
        setLocationOptions(data[0]);
      }
    });

    GetProfileStatusDropdown().then((data) => {
      if (data !== null) {
        setStatusOptions(data);
      }
    });
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilterValues((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    const newPrivateFilters = {
      experience: filterValues.experience,
      relevantExperience: filterValues.relevantExperience,
      rateCard: filterValues.rateCard,
      noticePeriod: filterValues.noticePeriod,
      status: filterValues.status,
      location: filterValues.location,
    };
    // Separate public and private filters
    const newPublicFilters = Object.fromEntries(
      Object.entries(filterValues).filter(
        ([key]) => !(key in lockedPublicFilters) && !(key in newPrivateFilters)
      )
    );
    onApply(newPublicFilters, newPrivateFilters);
  };

  const handelClose = (e) => {
    setFilterValues({
      ...lockedPublicFilters,
      experience: "",
      relevantExperience: "",
      rateCard: "",
      noticePeriod: "",
      status: "",
      location: "",
      jobCode: "",
    });

    op.current.toggle(e);
  };

  return (
    <>
      <a
        className="filterForm dropdown-toggle"
        type="button"
        onClick={(e) => op.current.toggle(e)}
      >
        <img
          src={process.env.PUBLIC_URL + "/assets/img/filter.svg"}
          alt="filter"
        />
      </a>
      <OverlayPanel ref={op} className="w-70">
        <h5 className="mb-3">Advanced Search Filter</h5>
        <div className="row">
          {/* <div className="col-12 mb-3">
            <label className="form-label">JobCode</label>
            <input
              type="text"
              value={jobCode}
              className="form-control form-control-sm"
              placeholder="Search by Name"
              onChange={(e) => setJobCode(e.target.value)}
            />
          </div> */}
          <div className="col-12 mb-3">
            <label className="form-label">Experience</label>
            <input
              name="experience"
              type="number"
              min="0"
              value={filterValues.experience}
              className="form-control form-control-sm"
              placeholder="Search by Experience"
              onChange={handleChange}
            />
          </div>
          <div className="col-12 mb-3">
            <label className="form-label">Relevant Experience</label>
            <input
              name="relevantExperience"
              type="number"
              min="0"
              value={filterValues.relevantExperience}
              className="form-control form-control-sm"
              placeholder="Search by Relevant Experience"
              onChange={handleChange}
            />
          </div>
          <div className="col-12 mb-3">
            <label className="form-label">RateCard</label>
            <input
              name="rateCard"
              type="number"
              min="0"
              value={filterValues.rateCard}
              className="form-control form-control-sm"
              placeholder="Search by RateCard"
              onChange={handleChange}
            />
          </div>
          <div className="col-12 mb-2">
            <label className="form-label">Select Status</label>
            <Dropdown
              name="status"
              value={filterValues.status}
              onChange={(e) => handleChange(e)}
              options={statusOptions}
              optionLabel="title"
              placeholder="Select a Status"
              showClear
              className="w-full"
              checkmark={true}
              highlightOnSelect={false}
            />
          </div>
          <div className="col-12 mb-2">
            <label className="form-label">Select Location</label>
            <Dropdown
              name="location"
              value={filterValues.location}
              onChange={(e) => handleChange(e)}
              options={locationOptions}
              optionLabel="title"
              placeholder="Select a Location"
              showClear
              filter
              className="w-full"
              checkmark={true}
              highlightOnSelect={false}
            />
          </div>
          <div className="col-12 mb-3">
            <label className="form-label">Notice Period</label>
            <input
              name="noticePeriod"
              type="number"
              min="0"
              value={filterValues.noticePeriod}
              className="form-control form-control-sm"
              placeholder="Search by Notice Period"
              onChange={handleChange}
            />
          </div>
          <div className="col-12 text-end">
            <button
              name="close"
              type="submit"
              className="btn btn-default rounded-1 me-3"
              onClick={handelClose}
            >
              Close
            </button>
            <button
              name="apply"
              type="submit"
              className="btn btn-primary rounded-1"
              onClick={handleSubmit}
            >
              Advance Search
            </button>
          </div>
        </div>
      </OverlayPanel>
    </>
  );
};
