import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { GetDropdown } from "../../../../../services/common/commonService";
import { searchUserfromKnox } from "../../../../../services/common/commonService";
import { headerElement } from "../../../../../utils/commonUtils";
import ViewSearch from "../ViewSearch";
import { AddEmployeeUsers } from "../../../../../services/master/userMaster/userMasterServices";
import { MultiSelect } from "primereact/multiselect";
import { useSelector } from "react-redux";

const EmployeeUserForm = ({ setReRenderKey, selectedCompany }) => {
  const toast = useRef(null);

  const [errors, setErrors] = useState({});

  const [name, setName] = useState("");
  const [officialEmailID, setOfficialEmailID] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState([]);
  const [search, setSearch] = useState("");
  const [empCode, setEmpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [selectedRow, setSelectedRow] = useState(null);
  const [viewModal, setViewModal] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  //options
  const [roleOptions, setRolesOptions] = useState([]);
  const { currentRole } = useSelector((state) => state.auth);
  useEffect(() => {
    // Status list

    GetDropdown(["Role"], selectedCompany?.compId).then((data) => {
      setRolesOptions(data[0].filter((item) => item.title !== "Vendor" && (currentRole!=="SuperAdmin" && item.title!=="SuperAdmin")));
    });
  }, [selectedCompany]);

  useEffect(() => {
    if (selectedUser !== null) {
      setDepartment(selectedUser?.department);
      setEmpCode(selectedUser?.employeeNumber);
      setName(selectedUser?.userName);
      setOfficialEmailID(selectedUser?.emailId);
    }
  }, [selectedUser]);

  const handelSearch = async (e) => {
    setIsSearching(true);
    const res = await searchUserfromKnox(search.trim());
    setIsSearching(false);
    setSelectedRow(res?.result);
    setViewModal(true);
  };

  const handelAdd = async (e) => {
    //validation
    e.preventDefault();
    setIsLoading(true);
    let newErrors = {};
    if (!empCode.trim()) newErrors.empCode = "Employee Code is required";
    if (!name.trim()) newErrors.name = "Name is required";
    if (!officialEmailID.trim())
      newErrors.officialEmailID = "Official Email ID is required";
    if (role.length === 0) newErrors.role = "Role is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              {Object.entries(newErrors).map(([key, value]) => {
                return <li>{value}</li>;
              })}
            </ul>
          </div>
        ),
        life: 3000,
      });

      setIsLoading(false);
      return;
    }

    const obj = {
      empCode: empCode,
      roles: role,
      department: department,
      compID: selectedCompany?.compId,
    };

    //submit Add user api
    const res = await AddEmployeeUsers(JSON.stringify(obj));

    if (res?.isSuccess) {
      setReRenderKey((prev) => !prev);
      toast.current.show({
        severity: "success",
        summary: res?.result,
        life: 3000,
      });
    } else {
      toast.current.show({
        severity: "error",
        summary:
          res?.errorMessages == null
            ? "something went wrong!"
            : res.errorMessages,
        life: 3000,
      });
    }

    setIsLoading(false);
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end g-2">
                <div className="col-md-3 d-flex flex-column">
                  <InputText
                    name="search"
                    value={search}
                    placeholder="Search Employee..."
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <button
                    type="button"
                    className="btn btn-dark rounded-1"
                    onClick={(e) => handelSearch(e)}
                    disabled={isSearching}
                  >
                    {isSearching ? (
                      <i
                        className="pi pi-spin pi-spinner"
                        style={{ fontSize: "1rem" }}
                      ></i>
                    ) : (
                      "Search"
                    )}
                  </button>
                </div>
              </div>
              <hr></hr>
              <div className="row align-items-end g-2">
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Employee Number*</label>
                  <InputText
                    name="empCode"
                    value={empCode}
                    invalid={errors.empCode}
                    disabled
                    placeholder="Employee Number"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Name*</label>
                  <InputText
                    name="name"
                    value={name}
                    invalid={errors.name}
                    disabled
                    placeholder="Name"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">EmailID*</label>
                  <InputText
                    name="officialEmailID"
                    value={officialEmailID}
                    invalid={errors.officialEmailID}
                    placeholder="Email ID"
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Role*</label>
                  <MultiSelect
                    name="role"
                    value={role}
                    invalid={errors.role}
                    onChange={(e) => {
                      setRole(e.value);
                    }}
                    options={roleOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select Role"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <button
                    type="submit"
                    className="btn btn-dark rounded-1"
                    onClick={(e) => handelAdd(e)}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <i
                        className="pi pi-spin pi-spinner"
                        style={{ fontSize: "1rem" }}
                      ></i>
                    ) : (
                      "+ Add"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {selectedRow && (
        <Dialog
          visible={viewModal}
          modal
          header={headerElement("Employee", "View Result")}
          maximizable
          style={{ width: "60vw" }}
          onHide={() => {
            if (!ViewSearch) return;
            setViewModal(false);
            setSelectedRow(null);
          }}
        >
          <ViewSearch
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
            setViewModal={setViewModal}
            setSelectedUser={setSelectedUser}
          />
        </Dialog>
      )}
    </>
  );
};

export default EmployeeUserForm;
