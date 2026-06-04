import React, { useEffect, useState } from "react";

import { Dropdown } from "primereact/dropdown";
import ExpandableRowGroupDemo from "./ExpandableRowGroupDemo";
import { GetJobByVendor, GetJobStatus } from '../../../../services/vendor/vendorServices';
import { useDispatch } from 'react-redux';
import { setJobs } from '../../../../features/Vendor/vendorDashboardSlice';
import { GetProfiles } from '../../../../services/profile/profileServices';
import { ConfirmDialog } from "primereact/confirmdialog";

const Dashboard = () => {
  const [statusOption, setStatusOption] = useState([]);
  const [status, setStatus] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [statusCount, SetStatusCount] = useState({
    TotalJob: 0,
    Profile_PMG: 0,
    Profile_Pending: 0,
    Profile_Rejected: 0,
    Profile_Shortlisted: 0,
    Candidate_onboarding: 0,
    Candidate_joined: 0,
    Backout: 0,
  });
  const dispatch = useDispatch();
  useEffect(() => {
    GetJobByVendor(null).then((data) => {
      if (data !== null) {
        dispatch(setJobs(data))

      }
    })
  }, [])
  useEffect(() => {
    fetchProfiles(null);
    GetJobStatus().then((data) => {
      if (data != null) {
        setStatusOption(data)
      }
    })
  }, []);

  const fetchProfiles = async (statusId) => {
    //setIsLoading(true);
    try {
      const data = await GetProfiles({ StatusID: statusId });
      GetStatusCount(data);
    } catch (err) {
      //ssetError("Failed to load data. Please try again.");
    } finally {
      //setIsLoading(false);
    }
  };
  const GetStatusCount = (data) => {
    const obj = {
      TotalJob: 0,
      Profile_PMG: 0,
      Profile_Pending: 0,
      Profile_Rejected: 0,
      Profile_Shortlisted: 0,
      Candidate_onboarding: 0,
      Candidate_joined: 0,
      Backout: 0,
    };

    obj.TotalJob = data.length;

    data.forEach((element) => {
      let Status = element.status;

      switch (Status) {
        case "Profile shared with PM":
        case "Profile shared with PMG":
        case "Profile reviewed":
        case "Schedule L1 Interview":
        case "Schedule L2 Interview":
        case "Schedule L3 Interview":
        case "In Progress":
          obj.Profile_Pending++
          break;
        case "Profile rejected":
          obj.Profile_Rejected++;
          break;
        case "Shortlisted":
          obj.Profile_Shortlisted++;
          break;
        case "Candidate onboarding":
          obj.Candidate_onboarding++;
          break;
        case "Candidate joined":
          obj.Candidate_joined++;
          break;
        case "Backout":
          obj.Backout++;
          break;
        default:
          break;
      }
    });

    SetStatusCount(obj);
  };
  const handelSearch = (event) => {
    event.preventDefault();
    const statusId = (status?.id === null || status?.id === undefined) ? null : status?.id
    GetJobByVendor(statusId).then((data) => {
      if (data !== null) {
        dispatch(setJobs(data))

      }
    })

    fetchProfiles(statusId)
  }
  const handelReset = (event) => {
    event.preventDefault();

    GetJobByVendor(null).then((data) => {
      if (data !== null) {
        dispatch(setJobs(data))

      }
    })

    fetchProfiles(null)
  }

  return (
    <>
      <ConfirmDialog />
      <div className="container-fluid">
        <div className="row h-100">
          <div className="col-sm-12 col-xl-12">
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="row align-items-end gx-2">
                  <div className="col-md-3 d-flex flex-column">
                    <label className="form-label">Job Status</label>
                    <Dropdown
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value);
                      }}
                      options={statusOption}
                      filter
                      optionLabel="status"
                      placeholder="Select Status"
                      showClear
                      className="w-full "
                      checkmark={true}
                      highlightOnSelect={false}
                    />
                  </div>
                  <div className="col-auto ">
                    <button type="button" className="btn btn-dark rounded-1" onClick={handelSearch}>
                      Search
                    </button>
                  </div>
                  <div className="col-auto ">
                    <button type="button" className="btn btn-dark rounded-1" onClick={handelReset}>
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
                        placeholder="Search by Job Code  | Title |  Designation  |  Location"
                      />
                    </div>
                  </div>

                  {/* <div className="col-auto border-start">
                  <button
                    type="button"
                    className="btn btn-dark rounded-1"

                  >
                    <i className="pi pi-check"></i> New Request
                  </button>
                </div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="row g-2 mt-1 h-100 cardsPack">
          <div className="col">
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Total Profiles</p>
                    <h4>{statusCount.TotalJob}</h4>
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
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Pending Profiles</p>
                    <h4>{statusCount.Profile_Pending}</h4>
                  </div>
                  <img
                    src={process.env.PUBLIC_URL + "/assets/img/pending.svg"}
                    alt="requisition"
                  />
                </div>
              </div>
            </div>
          </div>
          {/* <div className="col">
          <div className="card h-100  user-profile">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <p>Profiles Shared With PMG</p>
                  <h4>{statusCount.Profile_PMG}</h4>
                </div>
                <img
                  src={process.env.PUBLIC_URL + "/assets/img/pending.svg"}
                  alt="requisition"
                />
              </div>
            </div>
          </div>
        </div> */}
          <div className="col">
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Profiles Rejected</p>
                    <h4>{statusCount.Profile_Rejected}</h4>
                  </div>
                  <img
                    src={process.env.PUBLIC_URL + "/assets/img/rejected.svg"}
                    alt="requisition"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Profiles Shortlisted</p>
                    <h4>{statusCount.Profile_Shortlisted}</h4>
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
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Candidate Onboarding</p>
                    <h4>{statusCount.Candidate_onboarding}</h4>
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
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Candidate Joined</p>
                    <h4>{statusCount.Candidate_joined}</h4>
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
            <div className="card h-100  user-profile">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <p>Backout</p>
                    <h4>{statusCount.Backout}</h4>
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
    </>
  );
};
export default Dashboard;
