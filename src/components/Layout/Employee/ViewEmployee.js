import { InputText } from "primereact/inputtext";
import { dateConverter } from "../../../utils/commonUtils";

const ViewEmployee = ({ viewEmployeeData }) => {
  return (
    <>
      <div className="row h-100 mb-3">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body p-0">
              <div className="row align-items-top gx-2 gy-3">
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Employee Name</label>
                  <InputText
                    name="name"
                    value={viewEmployeeData?.name}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Date of Joining</label>
                  <InputText
                    name="doj"
                    value={dateConverter(viewEmployeeData?.doj)}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Position</label>
                  <InputText
                    name="position"
                    value={viewEmployeeData?.position}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Work Group</label>

                  <InputText
                    name="workGroup"
                    value={viewEmployeeData?.workGroup}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Work Location</label>
                  <InputText
                    name="workLocation"
                    value={viewEmployeeData?.workLocation}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Department</label>
                  <InputText
                    name="department"
                    value={viewEmployeeData?.department}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Team</label>
                  <InputText
                    name="team"
                    value={viewEmployeeData?.team}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Group</label>
                  <InputText
                    name="group"
                    value={viewEmployeeData?.group}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Part</label>
                  <InputText
                    name="part"
                    value={viewEmployeeData?.part}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div
                  style={{
                    borderBottom: "2px dotted #ccc",
                    margin: "10px 0",
                    width: "100%",
                  }}
                ></div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Date of Birth</label>
                  <InputText
                    name="dob"
                    value={dateConverter(viewEmployeeData?.dob)}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Gender</label>
                  <InputText
                    name="Gender"
                    value={viewEmployeeData?.gender}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Marital Status</label>
                  <InputText
                    name="maritalStatus"
                    value={viewEmployeeData?.maritalStatus}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Nationality</label>
                  <InputText
                    name="nationality"
                    value={viewEmployeeData?.nationality}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Mobile</label>
                  <InputText
                    name="mobile"
                    value={viewEmployeeData?.mobile}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Personal Email ID</label>
                  <InputText
                    name="personalEmailID"
                    value={viewEmployeeData?.personalEmailID}
                    tooltipOptions={{ position: "top" }}
                    disabled
                  />
                </div>

                <div className="col-md-12 d-flex flex-column">
                  <label className="form-label">Current Address</label>
                  <InputText
                    name="currentAddress"
                    style={{ overflowX: "auto", whiteSpace: "nowrap" }}
                    tooltipOptions={{ position: "top" }}
                    value={viewEmployeeData?.currentAddress}
                    disabled
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ViewEmployee;
