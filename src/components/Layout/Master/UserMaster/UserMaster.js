import React, { useEffect, useState } from "react";
import UserForm from "./UserForm";
import MasterLayout from "../MasterLayout";
import UserTable from "./UserTable";
import { Dropdown } from "primereact/dropdown";
import { GetCompany } from "../../../../services/master/masterServices";
import { useSelector } from "react-redux";



const UserMaster = () => {
  const [reRenderKey, setReRenderKey] = useState(false);
  const [eType, setEType] = useState({ id: 1, title: "Employee" });
  const [compId, setCompId] = useState({})
  const [companyOption, setCompanyOption] = useState([])
  const [eTypeOption, setETypeOption] = useState([
    { id: 1, title: "Employee" },
    { id: 2, title: "Vendor" },
    { id: 4, title: "BGV Vendor" },
    // { id: 3, title: "Condidate" },
  ]);


  const { currentRole } = useSelector((state) => state.auth);
  useEffect(() => {
    // Status list 
    GetCompany().then(
      data => {
        setCompanyOption(data);
        //setCompId(companyOption[0]);
        setCompId(data[0]?.compId);
      });
  }, []);

  const filteredOption = compId === 2 ? eTypeOption.filter(item => item.id !== 2) : eTypeOption

  return (
    <MasterLayout
      children={
        <div className="container-fluid">
          {
            currentRole === 'SuperAdmin' &&
            (<div className="col-md-3 d-flex flex-column">
              <label className="form-label">Company *</label>
              <Dropdown
                value={compId}
                onChange={(e) => {
                  setCompId(e.target.value);
                }}
                options={companyOption}
                optionLabel="companyName"
                placeholder="Select Company"
              />
            </div>)
          }
          {
            <div className="col-md-3 d-flex flex-column">
              <label className="form-label">UserType *</label>
              <Dropdown
                value={eType}
                onChange={(e) => {
                  setEType(e.target.value);
                }}
                options={filteredOption}
                optionLabel="title"
                placeholder="Select"
              />
            </div>
          }


          <hr></hr>
          <UserForm setReRenderKey={setReRenderKey} eType={eType} selectedCompany={compId} />
          <div className="row h-100 mt-2">
            <div className="col-sm-12 col-xl-12">
              <UserTable key={reRenderKey} setReRenderKey={setReRenderKey} eType={eType} />
            </div>
          </div>
        </div>
      }
    ></MasterLayout>
  );
};

export default UserMaster;
