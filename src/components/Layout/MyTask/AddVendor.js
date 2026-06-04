import React, { useState, useRef, useEffect } from "react";
import List from "./List";
import { AssignVendorToJob } from "../../../services/pmg/pmgServices";
import { useSelector } from "react-redux";
import { GetVendorsByJobId } from "../../../services/pmg/pmgServices";
import { Dropdown } from "primereact/dropdown";
import { ScrollPanel } from "primereact/scrollpanel";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";

const AddVendor = ({ options }) => {
  const toast = useRef(null);
  const JobCode = useSelector((state) => state.myTask.rowJobId);
  const [vendorList, setVendorList] = useState([]);
  const [dropdownValue, setDropdownValue] = useState(null);
  const [vendor, setVendor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    if (JobCode) {
      fetchVendorList(JobCode);
    }
  }, [JobCode]);

  const fetchVendorList = async () => {
    setIsLoading(true);
    try {
      const data = await GetVendorsByJobId(JobCode);
      const list = data?.map((item) => ({ ...item, isChecked: true }));
      setVendorList(list);
      setError(null);
    } catch (err) {
      setError("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const toggleSwitch = (id) => {
    setVendorList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, isChecked: !item.isChecked } : item
      )
    );
  };

  const handelAdd = () => {
    const exists = vendorList.some((item) => item.id === vendor.id);

    if (!exists) {
      setVendorList([...vendorList, vendor]);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const parameters = vendorList
        .filter((item) => item.isChecked === true)
        .map((item) => Number(item.id));
      await AssignVendorToJob(JobCode, parameters);
      fetchVendorList(JobCode);
      setError(null);
    } catch {
      setError("Failed to save data. Please try again.");
    } finally {
      setIsLoading(false);
      setDropdownValue(null);
      setVendor(null);
      toast.current.show({
        severity: "success",
        summary: "Operation successful!",
        detail: "Action Completed!",
        life: 2000,
      });
    }
  };

  return (
    <div className="slideout user-profile py-5 px-4">
      <Toast ref={toast} position="top-right" />
      <h5 className=" fs-6">Add Vendor</h5>
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label fs-6">Select Vendor</label>
          <Dropdown
            value={dropdownValue}
            onChange={(e) => {
              setVendor({ ...e.target.value, isChecked: true });
              setDropdownValue(e.target.value);
            }}
            options={options}
            optionLabel="title"
            placeholder="Select a vendor"
            className="w-full md:w-14rem"
            checkmark={true}
            highlightOnSelect={false}
          />
        </div>
        <div className="col-12 text-end">
          <button
            type="button"
            className="btn btn-dark rounded-1"
            disabled={isLoading}
            onClick={handelAdd}
          >
            Add
          </button>
        </div>
      </div>
      <div className="flex-auto mt-4 ">
        <div className="d-flex justify-content-between align-items-center py-1">
          <label className="form-label fs-6">Selected Vendors</label>
          <label className="form-label fs-6">Active</label>
        </div>
        <ScrollPanel
          style={{ width: "100%", height: "319px" }}
          className="custombar2 border listBox"
        >
          {vendorList.map((item) => (
            <List item={item} toggleSwitch={toggleSwitch} />
          ))}
        </ScrollPanel>
        <div className="row g-3">
          <div className="col-12 text-end">
            <Button
              label="Cancel"
              className="me-2 hide"
              size="small"
              outlined
              severity="secondary"
            />
            <Button
              label="Save"
              size="small"
              severity="secondary"
              disabled={isLoading}
              onClick={handleSave}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddVendor;
