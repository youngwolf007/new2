import React, { useState, useRef, useEffect } from "react";
import { AssignVendorToJob } from "../../../services/pmg/pmgServices";
import { GetVendorsByJobId } from "../../../services/pmg/pmgServices";
import { Dropdown } from "primereact/dropdown";
import { ScrollPanel } from "primereact/scrollpanel";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { Sidebar } from 'primereact/sidebar';
import { MultiSelect } from "primereact/multiselect";
import { confirmDialog } from "primereact/confirmdialog";


const AddVendorSidebar = ({ options, isOpen, setIsOpen, JobCode }) => {
  const toast = useRef(null);
  //const JobCode = useSelector((state) => state.myTask.rowJobId);
  const [vendorList, setVendorList] = useState([]);
  const [initialVendorList, setInitialVendoList] = useState([]);
  const [dropdownValue, setDropdownValue] = useState([]);
  const [tempVendors, setTempVendors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [visible, setVisible] = useState(false);



  useEffect(() => {
    if (JobCode) {
      fetchVendorList();
    }
  }, [JobCode]);

  useEffect(() => {
    if (!!error) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: error,
        life: 3000,
      });
      setError(null);
    }
  }, [error]);

  const fetchVendorList = async () => {
    setIsLoading(true);
    try {
      const data = await GetVendorsByJobId(JobCode);

      if (data !== null) {
        const list = data?.map((item) => ({ ...item, isChecked: true }));
        setInitialVendoList(list);
        setVendorList(list);
        setError(null);
      }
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

  const handleChange = (e) => {
    const selectedValues = Array.from(e.target.value).map((option) => {
      const { id, title } = option;
      return {
        id: id,
        title: title,
        isChecked: true,
      };
    });
    setDropdownValue(e.target.value);
    setTempVendors(selectedValues);
  };

  const handelAdd = () => {
    if (tempVendors.length === 0) {
      setError("Please select at least one option");
      return;
    }

    const newVendors = tempVendors.filter((vendor) => {
      return !vendorList.some((item) => item.id === vendor.id);
    });
    if (newVendors.length === 0) {
      setError("All selected item already added");
      return;
    }

    setVendorList([...vendorList, ...newVendors]);
    setTempVendors([]);
    setDropdownValue([]);

  };

  const handleSave = async () => {
    setIsLoading(true);

    const accept = async() => {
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
        setTempVendors([]);
        setDropdownValue([]);
        toast.current.show({
          severity: "success",
          summary: "Operation successful!",
          detail: "Action Completed!",
          life: 2000,
        });
        setIsOpen(false);
  
        //window.location.reload();
      }
    }
    confirmDialog({
      message: 'Are you sure you want to save the changes?',
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      defaultFocus: 'accept',
      accept
    });
  
  };
  const handleCancel = () => {
    setIsLoading(false);
    setTempVendors([]);
    setDropdownValue([]);
    setVendorList(initialVendorList);
    //setVendor(null);
    setIsOpen(false);
  };
  const customHeader = (
    <div className="d-flexflex align-items-center gap-2">
      <h5 className=" fs-6">Add Vendors</h5>
    </div>
  );
  return (
    // <div className={`slideout user-profile py-5 px-4 ${isOpen ? "on" : ""}`}>
    <Sidebar header={customHeader} visible={isOpen} onHide={() => setIsOpen(false)} className="vendorSidebar" position="right" >
      <Toast ref={toast} position="top-right" />

      <div className="row g-3 align-items-end">
        <div className="col-10">
          <label className="form-label fs-6">Select Vendor for <span className="jobName">{JobCode}</span></label>
          <MultiSelect
            value={dropdownValue}
            onChange={(e) => handleChange(e)}
            options={options}
            optionLabel="title"
            placeholder="Select a vendor"
            className="w-100"
            checkmark={true}
            filter
            highlightOnSelect={false}
            maxSelectedLabels={3}
          />
        </div>
        <div className="col-2 text-end">
          <button
            type="button"
            className="btn btn-dark rounded-1"
            disabled={isLoading || tempVendors.length === 0}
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
            <div
              className="d-flex justify-content-between align-items-center px-3 border-bottom"
              key={item.id}
            >
              <label>{item.title}</label>
              <InputSwitch
                checked={item.isChecked}
                onChange={() => toggleSwitch(item.id)}
                disabled={item.isChecked && vendorList.filter(v=>v.isChecked).length===1}
              />
            </div>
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
              onClick={handleCancel}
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
    </Sidebar>
  );
};

export default AddVendorSidebar;
