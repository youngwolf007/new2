import { useState, useEffect, useRef } from "react";
import { MultiSelect } from "primereact/multiselect";
import { GetDropdown } from "../../../../services/common/commonService";
import { Dropdown } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import {
  EditEmployeeUsers,
  EditVendorUsers,
} from "../../../../services/master/userMaster/userMasterServices";

import { useSelector } from "react-redux";
import { GetVendorDropDownList } from "../../../../services/HR/CandidateService";
const EditUser = ({ selectedRow, setReRenderKey, eType }) => {
  const toast = useRef(null);

  const [errors, setErrors] = useState({});
  const { currentRole } = useSelector((state) => state.auth);
  const [role, setRole] = useState([]);
  const [name, setName] = useState(selectedRow?.username);
  const [editEmailID, setEditEmailID] = useState(selectedRow?.email);
  const [mobile, setMobile] = useState(selectedRow?.mobile);
  const [vendor, setVendor] = useState({
    id: selectedRow?.vendorID,
    title: selectedRow?.vendorName,
  });
  const [isLocked, setIsLocked] = useState(
    !selectedRow?.isLocked ? { id: 0, title: "No" } : { id: 1, title: "Yes" }
  );
  const [isLoading, setIsLoading] = useState(false);

  //options
  const [roleOptions, setRolesOptions] = useState([]);
  const [vendorOptions, setVendorOptions] = useState([]);

  const [isLockedOptions, setIsLockedOptions] = useState([
    { id: 1, title: "Yes" },
    { id: 0, title: "No" },
  ]);

  useEffect(() => {
    let isbgv = false;
    if (eType.title === "Vendor")
    {
      isbgv = false;       
    }
    else {
      isbgv=true
    }
    // Vendorlist
     GetVendorDropDownList(eType.id,1,isbgv).then((res) => {
           if (res?.isSuccess) {
             setVendorOptions(res?.result);
           } 
         });

    // Role list
    GetDropdown(["Role"]).then((data) => {
      setRolesOptions(data[0].filter((item) => item.title !== "Vendor" && (currentRole!=="SuperAdmin" && item.title!=="SuperAdmin")));

      if (eType.title === "Employee") {
        const r = selectedRow?.roles?.split(",").map((item) => item.trim());
        const options = data[0].filter((item) => r?.includes(item.title));
        setRole(options);
      }
    });
  }, []);

  const handelEdit = async (e) => {
    //validation
    e.preventDefault();
    setIsLoading(true);

    let res = null;

    if (eType.title === "Employee") {

      let newErrors = {};
      
      if (role.length===0) newErrors.role = "Role is required";
      if(isLocked===null)newErrors.isLocked = "IsLocked is required";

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
        roles: role.length == 0 ? null : role,
        isLocked: isLocked === null ? null : isLocked?.id,
        knoxID: selectedRow?.knoxID,
      };

      //submit edit user api
      res = await EditEmployeeUsers(JSON.stringify(obj));
    } else if (eType.title === "Vendor" || eType.title === "BGV Vendor") {
      // if (
      //   !name?.trim() &&
      //   !editEmailID?.trim() &&
      //   !mobile?.trim() &&
      //   !vendor?.title &&
      //   isLocked === null
      // ) {
      //   toast.current.show({
      //     severity: "error",
      //     summary: "Form is Empty!",
      //     life: 3000,
      //   });

      //   setIsLoading(false);
      //   return;
      // }

      let newErrors = {};
      //validation

      if (!name.trim()) newErrors.name = "Name is required";
      if (name.trim() && name.trim().length > 100)
        newErrors.name = "Name should be less than 100 characters";

      if (!editEmailID.trim()) newErrors.emailID = "Email is required";
      if (editEmailID.trim() && editEmailID.trim().length > 100)
        newErrors.emailID = "EmailID should be less than 100 characters";

      if (editEmailID.trim() && !/^\S+@\S+\.\S+$/.test(editEmailID))
        newErrors.emailID = "Invalid email format";

      if (!mobile.trim()) newErrors.mobile = "Mobile number is required";
      if (mobile.trim() && !/^\d{10}$/.test(mobile))
        newErrors.mobile = "Mobile number must be 10 digits";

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
        username: name,
        email: selectedRow?.email,
        editEmail: editEmailID,
        mobile: mobile,
        vendorId: vendor.id,
        isLocked: isLocked === null ? null : isLocked?.id,
      };

      //submit edit user api
      res = await EditVendorUsers(JSON.stringify(obj));
    }

    if (res?.isSuccess) {
      toast.current.show({
        severity: "success",
        summary: res?.result,
        life: 3000,
      });
      setTimeout(() => {
        setIsLoading(false);
        setReRenderKey((prev) => !prev);
      }, 2000);
    } else {
      toast.current.show({
        severity: "error",
        summary:
          res?.errorMessages == null
            ? "something went wrong!"
            : res.errorMessages,
        life: 3000,
      });

      setIsLoading(false);
    }
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end g-2">
                {eType.title === "Employee" && (
                  <div className="col-md-3 d-flex flex-column">
                    <label className="form-label">Role</label>
                    <MultiSelect
                      name="role"
                      value={role}
                      onChange={(e) => {
                        setRole(e.value);
                      }}
                      options={roleOptions}
                      optionLabel="title"
                      filter
                      placeholder="Select Role"
                    />
                  </div>
                )}

                {(eType.title === "Vendor" || eType.title === "BGV Vendor") && (
                  <>
                    <div className="col-md-3 d-flex flex-column">
                      <label className="form-label">Name</label>
                      <InputText
                        name="name"
                        value={name}
                        invalid={errors.name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter Name"
                      />
                    </div>
                    <div className="col-md-3 d-flex flex-column">
                      <label className="form-label">EmailID</label>
                      <InputText
                        name="editEmailID"
                        value={editEmailID}
                        invalid={errors.editEmailID}
                        placeholder="Enter Email ID"
                        onChange={(e) => setEditEmailID(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3 d-flex flex-column">
                      <label className="form-label">Mobile</label>
                      <InputText
                        name="mobile"
                        value={mobile}
                        invalid={errors.mobile}
                        placeholder="Enter Mobile Number"
                        onChange={(e) => setMobile(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3 d-flex flex-column">
                      <label className="form-label">Vendor</label>
                      <Dropdown
                        name="vendor"
                        value={vendor}
                        onChange={(e) => {
                          setVendor(e.target.value);
                        }}
                        options={vendorOptions}
                        invalid={errors.vendor}
                        optionLabel="title"
                        filter
                        placeholder="Select vendor"
                      />
                    </div>
                  </>
                )}

                {/* <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">IsActive</label>
                  <Dropdown
                    value={isActive}
                    onChange={(e) => {
                      setIsActive(e.target.value);
                    }}
                    options={isActiveOptions}
                    optionLabel="title"
                    placeholder="Select"
                  />
                </div> */}

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">IsLocked</label>
                  <Dropdown
                    name={isLocked}
                    value={isLocked}
                    onChange={(e) => {
                      setIsLocked(e.target.value);
                    }}
                    invalid={errors.isLocked}
                    options={isLockedOptions}
                    optionLabel="title"
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <button
                    type="submit"
                    className="btn btn-dark rounded-1"
                    onClick={(e) => handelEdit(e)}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <i
                        className="pi pi-spin pi-spinner"
                        style={{ fontSize: "1rem" }}
                      ></i>
                    ) : (
                      "Save"
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EditUser;
