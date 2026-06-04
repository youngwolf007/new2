import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { AddVendorUsers } from "../../../../../services/master/userMaster/userMasterServices";
import { GetVendorDropDownList } from "../../../../../services/HR/CandidateService";

const VendorUserForm = ({ setReRenderKey, eType }) => {
  const toast = useRef(null);

  const [errors, setErrors] = useState({});

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [emailID, setEmailID] = useState("");
  const [mobile, setMobile] = useState("");
  const [vendor, setVendor] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  //options
  const [vendorOptions, setVendorOptions] = useState([]);
  useEffect(() => {
    let isbgv = false;
    if (eType.title === "Vendor") {
      isbgv = false;
    }
    else {
      isbgv = true
    }
    GetVendorDropDownList(eType.id, 1, isbgv).then((res) => {
      if (res?.isSuccess) {
        setVendorOptions(res?.result);
      }
    });
  }, [eType]);

  const handelAdd = async (e) => {
    //validation
    e.preventDefault();
    setIsLoading(true);
    let newErrors = {};

    if (!name.trim()) newErrors.name = "Name is required";
    if (name.trim().length > 100)
      newErrors.name = "Name should be less than 100 characters";

    if (!password.trim()) newErrors.password = "Password is required";
    if (password.trim().length > 100)
      newErrors.password = "Password should be less than 100 characters";

    if (!emailID.trim()) newErrors.emailID = "Official Email ID is required";
    else if (emailID.trim().length > 100)
      newErrors.emailID = "EmailID should be less than 100 characters";
    else if (!/^\S+@\S+\.\S+$/.test(emailID)) {
      newErrors.emailID = "Invalid email format";
    }

    // Mobile number validation (should be exactly 10 digits)
    if (!mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!/^\d{10}$/.test(mobile)) {
      newErrors.mobile = "Mobile number must be 10 digits";
    }

    if (!vendor?.title) newErrors.vendor = "Vendor is required";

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
      password: password,
      email: emailID,
      mobile: mobile,
      vendorId: vendor.id,
      compID: 1,
      userType: eType.id
    };

    //submit Add user api
    const res = await AddVendorUsers(JSON.stringify(obj));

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
                  <label className="form-label">Name*</label>
                  <InputText
                    name="name"
                    value={name}
                    invalid={errors.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter Name"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Password*</label>
                  <InputText
                    name="password"
                    value={password}
                    invalid={errors.password}
                    placeholder="Enter password"
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">EmailID*</label>
                  <InputText
                    name="emailID"
                    value={emailID}
                    invalid={errors.emailID}
                    placeholder="Enter Email ID"
                    onChange={(e) => setEmailID(e.target.value)}
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Mobile*</label>
                  <InputText
                    name="mobile"
                    value={mobile}
                    invalid={errors.mobile}
                    placeholder="Enter Mobile Number"
                    onChange={(e) => setMobile(e.target.value)}
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Vendor*</label>
                  <Dropdown
                    name="vendor"
                    value={vendor}
                    invalid={errors.vendor}
                    onChange={(e) => {
                      setVendor(e.target.value);
                    }}
                    options={vendorOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select vendor"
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
    </>
  );
};

export default VendorUserForm;
