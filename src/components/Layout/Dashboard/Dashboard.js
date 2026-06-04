import React, {useState,useEffect, useRef } from "react";
import {GetRequisitionStatusDropDown,GetAllRequisitionSummary,} from "../../../../src/services/dashBoard/dashBoardService";
import { useDispatch, useSelector } from "react-redux";
import { Dropdown } from "primereact/dropdown"; 
import ExpandableRowGroupDemo from "./ExpandableRowGroupDemo";
import { GetDropdown } from "../../../services/common/commonService";
import { setProducts } from "../../../features/DashBoard/dashBoardSlice";
import { useNavigate } from "react-router-dom";
import { OverlayPanel } from "primereact/overlaypanel";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentRole } = useSelector((state) => state.auth);
  const op = useRef(null);
  //Status count
  //This is hold the initial value 
  const [statusCount, SetStatusCount] = useState({
    TotalRequition: 0,
    Approval_Pending: 0,
    Approval_Rejected: 0,
    Approval_Accepted: 0,
    In_progress: 0,
    Completed: 0,
  });
    const [objids,setobjids] = useState({
     RequestionId:0,
     ApprovalPendingId:0,
     ApprovalRejectedId:0,
     ApprovalAcceptedId:0,
     InprocessId:0,
     CompletedId:0,
    });
    useEffect(()=>{
     GetRequisitionStatusDropDown().then((data)=>{
      const mappedIds={};
      data.forEach((item)=>{
         switch(item.title.toLowerCase()){
         case "approval pending":
         mappedIds.ApprovalPendingId=item.id;
          break;
        case "approval rejected":
          mappedIds.ApprovalRejectedId=item.id
          break;
        case "approval accepted":
          mappedIds.ApprovalAcceptedId=item.id
          break;
        case "in progress":
         mappedIds.InprocessId=item.id
          break;
        case "completed":
          mappedIds.CompletedId=item.id
          break;
        default:
          break;
        }
      });
      setobjids(mappedIds);
     });
    },[]);
  //drop down value
  const [status, setStatus] = useState(null);
  const [department, setDepartment] = useState(null);
  const [designation, setDesignation] = useState(null);
  const [location, setLocation] = useState(null);
  const [project, setProject] = useState(null);
  const [employeeType, setEmployeeType] = useState(null);
  const [requisitionCode, setRequisitionCode] = useState(null);

  //drop down options
  const [requisitionStatus, setRequisitionStatus] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [designationOptions, setDesignationOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [employeeTypeOptions, setEmployeeTypeOptions] = useState([]);
  const [filterText, setFilterText] = useState("");
  const[selectedCard, setselectedCard]=useState("");
  
    useEffect(()=>{
      if(filterText?.trim())
      {
      const obj = {
      TotalRequition: 0,
      Approval_Pending: 0,
      Approval_Rejected: 0,
      Approval_Accepted: 0,
      In_progress: 0,
      Completed: 0,
      };
      const filter = {
      statusID: status?.id,
      departmentID: department?.id,
      designationID: designation?.id,
      locationID: location?.id,
      projectID: project?.id,
      eTypeID: employeeType?.id,
      requisitionCode: requisitionCode,
    };
     GetAllRequisitionSummary(filter).then((data)=>{
    const filtered= filterData(data, filterText);
    obj.TotalRequition = filtered.length;
    filtered.forEach((element) => {
      let Status = element.status;
      switch (Status) {
        case "Approval Pending":
          obj.Approval_Pending++;
          break;
        case "Approval Rejected":
          obj.Approval_Rejected++;
          break;
        case "Approval Accepted":
          obj.Approval_Accepted++;
          break;
        case "In progress":
          obj.In_progress++;
          break;
        case "Completed":
          obj.Completed++;
          break;
        default:
          break;
      }
    });
    SetStatusCount(obj);
 
     });
    }
    },[filterText]);
  
    useEffect(() => {
    GetAllRequisitionSummary({}).then((data) => {
      if (data !== null) {
        dispatch(setProducts(data));
        GetStatusCount(data);
      }
    });
    //requisition dropdown
    GetRequisitionStatusDropDown().then((data) => {
      setRequisitionStatus(data);
    });

    GetDropdown([
      "Department",
      "Designation",
      "Location",
      "Project",
      "EmployeeType",
    ]).then((data) => {
      if (data !== null) {
        setDepartmentOptions(data[0]);
        setDesignationOptions(data[1]);
        setLocationOptions(data[2]);
        setProjectOptions(data[3]);
        setEmployeeTypeOptions(data[4]);
      }
    });
  }, [currentRole]);

  const handelSearch = async () => {
    const filter = {
      statusID: status?.id,
    };

    GetAllRequisitionSummary(filter).then((data) => {
      if (data !== null) {
        dispatch(setProducts(data));
        GetStatusCount(data);
      }
    });
  };
  const handelFilterCart= async(id)=>{
    setselectedCard(id);
    const filter = {
      statusID: id,
      departmentID: department?.id,
      designationID: designation?.id,
      locationID: location?.id,
      projectID: project?.id,
      eTypeID: employeeType?.id,
      requisitionCode: requisitionCode,
    };
    GetAllRequisitionSummary(filter).then((data) => {
      if (data !== null) {
        dispatch(setProducts(data));
      }
    });
  };
  const handelReset = async () => {
    setStatus(null);
    setDepartment(null);
    setDesignation(null);
    setLocation(null);
    setProject(null);
    setEmployeeType(null);

    GetAllRequisitionSummary({}).then((data) => {
      if (data !== null) {
        dispatch(setProducts(data));

        GetStatusCount(data);
      }
    });
  };
  const handelAdvancedSearch = async () => {
    const filter = {
      statusID: status?.id,
      departmentID: department?.id,
      designationID: designation?.id,
      locationID: location?.id,
      projectID: project?.id,
      eTypeID: employeeType?.id,
      requisitionCode: requisitionCode,
    };
    GetAllRequisitionSummary(filter).then((data) => {
      if (data !== null) {
        dispatch(setProducts(data));
        if(filterText?.trim())
        {
             const filtered= filterData(data, filterText);
             GetStatusCount(filtered);
        }
        else{
           GetStatusCount(data);
        }
       
      }
    });
  };
  //Common function  create to filter text and Advance search for cart count display.
const filterData=(data, filterText)=>{
  if(!filterText || filterText.trim===null)
  {
    return data
  }
    const searchData=filterText?.toLocaleLowerCase()||"";
    return data.filter((item)=>(item.requitionTitle && item.requitionTitle.toLowerCase().includes(searchData))||
    (item.reqCode && item.reqCode.toLowerCase().includes(searchData)) ||
    (item.department && item.department.toLowerCase().includes(searchData))||
    (item.projectName && item.projectName.toLowerCase().includes(searchData))||
    (item.status && item.status.toLowerCase().includes(searchData)) ||
    (item.requestedBy && item.requestedBy.toLowerCase().includes(searchData)) ||
    (item.requestedDate?.toString().toLowerCase().includes(searchData)) ||
    (item.noOfProfile?.toString().toLowerCase().includes(searchData)) ||
    (item.TatDays?.toString().toLowerCase().includes(searchData)) ||
    (item.totalPositions?.toString().toLowerCase().includes(searchData)))
};

  const handelResetForm = (e) => {
    setStatus(null);
    setDepartment(null);
    setDesignation(null);
    setLocation(null);
    setProject(null);
    setEmployeeType(null);
    setRequisitionCode(null);
    setFilterText(null);
    op?.current?.toggle(e);
  };

  const handelNewRequest = () => {
    navigate("/req");
  };

  //Status count
  const GetStatusCount = (data) => {
    const obj = {
      TotalRequition: 0,
      Approval_Pending: 0,
      Approval_Rejected: 0,
      Approval_Accepted: 0,
      In_progress: 0,
      Completed: 0,
    };

    obj.TotalRequition = data.length;

    data.forEach((element) => {
      let Status = element.status;

      switch (Status) {
        case "Approval Pending":
          obj.Approval_Pending++;
          break;
        case "Approval Rejected":
          obj.Approval_Rejected++;
          break;
        case "Approval Accepted":
          obj.Approval_Accepted++;
          break;
        case "In progress":
          obj.In_progress++;
          break;
        case "Completed":
          obj.Completed++;
          break;
        default:
          break;
      }
    });

    SetStatusCount(obj);
  };
  
  return (
    <div className="container-fluid">
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end gx-2">
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Requisition Status</label>
                  <Dropdown
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                    }}
                    options={requisitionStatus}
                    optionLabel="title"
                    placeholder="Select Status"
                  />
                </div>
                <div className="col-auto ">
                  <button
                    type="button"
                    className="btn btn-dark rounded-1"
                    onClick={handelSearch}
                  >
                    Search
                  </button>
                </div>
                <div className="col-auto ">
                  <button
                    type="button"
                    className="btn btn-dark rounded-1"
                    onClick={handelReset}
                  >
                    Reset
                  </button>
                </div>
                <div className="col-md col-12  border-md-start">
                  <div className="input-group my-2 my-md-0">
                    <input
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      type="text"
                      className="form-control no-focus"
                      placeholder="Search by   Req.Code |  Req. Title  |  Department  |  Project |  Req. Status"
                    />
                    <a className="filterForm dropdown-toggle" type="button" onClick={(e) => op?.current?.toggle(e)}>
                      <img src={process.env.PUBLIC_URL + "/assets/img/filter.svg"} alt="filter" /> </a>
                    <OverlayPanel ref={op} className="w-70">
                      <h5 className="mb-3">Advanced Search Filter</h5>
                      <div className="row">
                        <div className="col-12 mb-3">
                          <label className="form-label">Requisition Code</label>
                          <input
                            type="text"
                            value={requisitionCode}
                            className="form-control form-control-sm"
                            placeholder="Search Requisition Code"
                            onChange={(e) => {
                              setRequisitionCode(e.target.value);
                            }}
                          />
                        </div>
                        <div className="col-12 mb-2">
                          <label className="form-label">
                            Select Department
                          </label>
                          <Dropdown
                            value={department}
                            onChange={(e) => {
                              setDepartment(e.target.value);
                            }}
                            options={departmentOptions}
                            filter
                            optionLabel="title"
                            placeholder="Select a Department"
                            showClear
                            className="w-full "
                            checkmark={true}
                            highlightOnSelect={false}
                          />
                        </div>
                        <div className="col-12 mb-2">
                          <label className="form-label">
                            Select Designation
                          </label>
                          <Dropdown
                            value={designation}
                            onChange={(e) => {
                              setDesignation(e.target.value);
                            }}
                            options={designationOptions}
                            filter
                            optionLabel="title"
                            placeholder="Select a Designation"
                            showClear
                            className="w-full "
                            checkmark={true}
                            highlightOnSelect={false}
                          />
                        </div>
                        <div className="col-12 mb-2">
                          <label className="form-label">Select Location</label>
                          <Dropdown
                            value={location}
                            onChange={(e) => {
                              setLocation(e.target.value);
                            }}
                            options={locationOptions}
                            filter
                            optionLabel="title"
                            placeholder="Select a Location"
                            showClear
                            className="w-full "
                            checkmark={true}
                            highlightOnSelect={false}
                          />
                        </div>
                        <div className="col-12 mb-2">
                          <label className="form-label">Select Project</label>
                          <Dropdown
                            value={project}
                            onChange={(e) => {
                              setProject(e.target.value);
                            }}
                            options={projectOptions}
                            filter
                            optionLabel="title"
                            placeholder="Select a Project"
                            showClear
                            className="w-full "
                            checkmark={true}
                            highlightOnSelect={false}
                          />
                        </div>
                        <div className="col-12 mb-2">
                          <label className="form-label">
                            Select Employee Type
                          </label>
                          <Dropdown
                            value={employeeType}
                            onChange={(e) => {
                              setEmployeeType(e.target.value);
                            }}
                            options={employeeTypeOptions}
                            filter
                            optionLabel="title"
                            placeholder="Select a Employee Type"
                            showClear
                            className="w-full "
                            checkmark={true}
                            highlightOnSelect={false}
                          />
                        </div>
                        <div className="col-12 text-end">
                          <button
                            type="submit"
                            className="btn btn-default rounded-1 me-3"
                            onClick={(e) => handelResetForm(e)}
                          >
                            Close
                          </button>
                          <button
                            type="submit"
                            className="btn btn-primary rounded-1"
                            onClick={handelAdvancedSearch}
                          >
                            Advance Search
                          </button>
                        </div>
                      </div>
                    </OverlayPanel>
                  </div>
                </div>

                {(currentRole === "Admin" || currentRole === "PM") && (
                  <div className="col-auto border-start">
                    <button
                      type="button"
                      className="btn btn-dark rounded-1"
                      onClick={handelNewRequest}
                    >
                      <i className="pi pi-check"></i> New Request
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row g-2 mt-1 h-100 cardsPack">
        <div className="col">
          <div className="card h-100  user-profile" style={{border:selectedCard===objids.RequestionId?"1px solid #FF8A1B":""}}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p>Total Requisition</p>
                  <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.RequestionId)}><u>{statusCount.TotalRequition}</u></h4>
                </div>
                <img
                  src={process.env.PUBLIC_URL + "/assets/img/requisition.svg"}
                  alt="requisition"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="col">
          <div className="card h-100  user-profile" style={{border:selectedCard===objids.ApprovalAcceptedId?"1px solid #FF8A1B":""}}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p>Requisition Approved</p>
                  <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.ApprovalAcceptedId)}><u>{statusCount.Approval_Accepted}</u></h4>
                </div>
                <img
                  src={process.env.PUBLIC_URL + "/assets/img/approved.svg"}
                  alt="requisition"
                />
              </div>
            </div>
          </div>
        </div>
        {currentRole === "PMG" || currentRole === "HR" ? (
          <></>
        ) : (
          <div className="col">
            <div className="card h-100  user-profile" style={{border:selectedCard===objids.ApprovalPendingId?"1px solid #FF8A1B":""}}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Approval Pending</p>
                    <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.ApprovalPendingId)}><u>{statusCount.Approval_Pending}</u></h4>
                  </div>
                  <img
                    src={process.env.PUBLIC_URL + "/assets/img/pending.svg"}
                    alt="requisition"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
        {currentRole === "PMG" || currentRole === "HR" ? (
          <></>
        ) : (
          <div className="col">
            <div className="card h-100  user-profile" style={{border:selectedCard===objids.ApprovalRejectedId?"1px solid #FF8A1B":""}}>
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Approval Rejected</p>
                    <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.ApprovalRejectedId)}><u>{statusCount.Approval_Rejected}</u></h4>
                  </div>
                  <img
                    src={process.env.PUBLIC_URL + "/assets/img/rejected.svg"}
                    alt="requisition"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="col">
          <div className="card h-100  user-profile" style={{border:selectedCard===objids.InprocessId?"1px solid #FF8A1B":""}}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p>In Progress</p>
                  <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.InprocessId)}><u>{statusCount.In_progress}</u></h4>
                </div>
                <img
                  src={process.env.PUBLIC_URL + "/assets/img/closed.svg"}
                  alt="requisition"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="col">
          <div className="card h-100  user-profile" style={{border:selectedCard===objids.CompletedId?"1px solid #FF8A1B":""}}>
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p>Completed</p>
                  <h4 style={{cursor:"pointer"}} onClick={()=>handelFilterCart(objids.CompletedId)}><u>{statusCount.Completed}</u></h4>
                </div>
                <img
                  src={process.env.PUBLIC_URL + "/assets/img/closed.svg"}
                  alt="requisition"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-2 h-100 mt-1">
        <div className="col">
          <div className="table-responsive">
            <ExpandableRowGroupDemo filterText={filterText} />
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
