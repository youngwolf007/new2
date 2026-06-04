import React, { useEffect, useState, useRef } from "react";
import { Toast } from "primereact/toast";
import { InputText } from "primereact/inputtext";
import { dateISOConverter } from "../../../utils/commonUtils";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { nationalities, genders, maritalStatuses } from "../../../utils/Constant";
import { GetDropdown } from "../../../services/common/commonService";
import { CreateOnboardingEmployee } from "../../../services/employee/employeeServices";

const AddEmployee = ({
  setVisibleAddEmployee,
  setSelectedRow,
  selectedRow,
}) => {
  const toast = useRef(null);

  const { jobApplicationCode, jobCode } = selectedRow;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  //field
  const [name, setName] = useState(
    selectedRow?.fullName == null ? "" : selectedRow.fullName
  );
  const [gender, setGender] = useState("");
  const [doj, setDOJ] = useState("");
  const [dob, setDOB] = useState("");
  const [currentAddress, setCurrentAddress] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  const [nationality, setNationality] = useState("");
  const [mobile, setMobile] = useState(
    selectedRow?.phone == null ? "" : selectedRow.phone
  );
  const [personalEmailID, setPersonalEmailID] = useState(
    selectedRow?.email == null ? "" : selectedRow.email
  );

  const [position, setPosition] = useState("");
  const [workGroup, setWorkGroup] = useState("");
  const [workLocation, setWorkLocation] = useState("");
  const [department, setDepartment] = useState("");
  const [team, setTeam] = useState("");
  const [group, setGroup] = useState("");
  const [part, setPart] = useState("");

  //extra
  const [dateOfJoining, setDateOfJoining] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  //options
  const [workGroupOptions, setWorkGroupOptions] = useState([]);
  const [workLocationOptions, setWorkLocationOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [teamOptions, setTeamOptions] = useState([]);
  const [groupOptions, setGroupOptions] = useState([]);
  const [partOptions, setPartOptions] = useState([]);
  const [genderOptions, setGenderOptions] = useState(genders);
  const [maritalStatusOptions, setMaritalStatusOptions] = useState(maritalStatuses);
  const [nationalityOptions, setNationalityOptions] = useState(nationalities);

  useEffect(() => {
    // Status list
    GetDropdown(["Department", "Location"]).then((data) => {
      setDepartmentOptions(data[0]);
      setWorkGroupOptions(data[0]);
      setTeamOptions(data[0]);
      setGroupOptions(data[0]);
      setPartOptions(data[0]);
      setWorkLocationOptions(data[1]);
    });
  }, []);

  const handelClose = (e) => {
    setVisibleAddEmployee(false);
    setSelectedRow(null);
  };

  const handelSubmit = async (e) => {
    //validation
    setIsSubmitting(true);

    e.preventDefault();
    let newErrors = {};

    if (!name.trim()) newErrors.name = "Name is required";
    if (name.trim().length > 30)
      newErrors.name = "Name should be less than 30 characters";
    if (!dateOfJoining) newErrors.dateOfJoining = "Date of Joining is required";
    if (!position.trim()) newErrors.position = "Position is required";
    if (!workGroup?.title) newErrors.workGroup = "Work Group is required";
    if (!workLocation?.title)
      newErrors.workLocation = "Work Location is required";
    if (!department?.title) newErrors.department = "Department is required";
    if (!team?.title) newErrors.team = "Team  is required";
    if (!group?.title) newErrors.group = "Group is required";
    if (!part?.title) newErrors.part = "Part is required";
    if (!dateOfBirth) newErrors.dateOfBirth = "Date of Birth is required";
    if (!gender?.title) newErrors.gender = "Gender is required";
    if (!maritalStatus?.title)
      newErrors.maritalStatus = "Marital Status is required";
    if (!nationality?.title) newErrors.nationality = "Nationality is required";

    // Mobile number validation (should be exactly 10 digits)
    if (!mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!/^\d{10}$/.test(mobile)) {
      newErrors.mobile = "Mobile number must be 10 digits";
    }

    // Email validation
    if (!personalEmailID.trim()) {
      newErrors.personalEmailID = "Personal Email ID is required";
    } else if (!/^\S+@\S+\.\S+$/.test(personalEmailID)) {
      newErrors.personalEmailID = "Invalid email format";
    }

    if (!currentAddress.trim())
      newErrors.currentAddress = "Current Address is required";
    if (currentAddress.trim().length > 500)
      newErrors.currentAddress =
        "Current Address should be less than 500 character";

    // Date validations
    const today = new Date().toISOString().split("T")[0];

    if (dateOfBirth && dateOfBirth >= today) {
      newErrors.dateOfBirth = "Date of Birth must be in the past";
    }

    if (dateOfJoining && dateOfJoining < today) {
      newErrors.dateOfJoining = "Date of Joining cannot be in the Past";
    }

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

      setIsSubmitting(false);
      return;
    }

    const obj = {
      applicationCode: jobApplicationCode,
      name: name,
      gender: gender?.title,
      doj: dateOfJoining,
      dob: dateOfBirth,
      currentAddress: currentAddress,
      maritalStatus: maritalStatus?.title,
      nationality: nationality?.title,
      mobile: mobile,
      personalEmailID: personalEmailID,
      position: position,
      jobProfile: jobCode,
      workGroup: workGroup?.title,
      workLocation: workLocation?.title,
      department: department?.title,
      team: team?.title,
      group: group?.title,
      part: part?.title,
      createdBy: 0,
    };

    //submit employee api
    const res = await CreateOnboardingEmployee(JSON.stringify(obj));

    if (res?.isSuccess) {
      toast.current.show({
        severity: "success",
        summary: res?.result,
        life: 3000,
      });

      setTimeout(() => {
        handelClose();
        window.location.reload();
      }, 3000);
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
    setIsSubmitting(false);
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="row h-100 mb-3">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body p-0">
              <div className="row align-items-top gx-2 gy-3">
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Employee Name*</label>
                  <InputText
                    name="name"
                    value={name}
                    placeholder="Name"
                    invalid={errors.name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="false"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Date of Joining*</label>
                  <Calendar
                    name="doj"
                    value={doj}
                    invalid={errors.dateOfJoining}
                    onChange={(e) => {
                      setDOJ(e.target.value);
                      setDateOfJoining(dateISOConverter(e.target.value));
                    }}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Position*</label>
                  <InputText
                    name="position"
                    value={position}
                    placeholder="Position"
                    invalid={errors.position}
                    onChange={(e) => setPosition(e.target.value)}
                    autoComplete="false"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Work Group*</label>
                  <Dropdown
                    name="workGroup"
                    value={workGroup}
                    onChange={(e) => setWorkGroup(e.target.value)}
                    options={workGroupOptions}
                    invalid={errors.workGroup}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Work Location*</label>
                  <Dropdown
                    name="workLocation"
                    value={workLocation}
                    onChange={(e) => setWorkLocation(e.target.value)}
                    options={workLocationOptions}
                    invalid={errors.workLocation}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Department*</label>
                  <Dropdown
                    name="department"
                    value={department}
                    invalid={errors.department}
                    onChange={(e) => setDepartment(e.target.value)}
                    options={departmentOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Team*</label>
                  <Dropdown
                    name="team"
                    value={team}
                    invalid={errors.team}
                    onChange={(e) => setTeam(e.target.value)}
                    options={teamOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Group*</label>
                  <Dropdown
                    name="group"
                    value={group}
                    invalid={errors.group}
                    onChange={(e) => setGroup(e.target.value)}
                    options={groupOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Part*</label>
                  <Dropdown
                    name="part"
                    value={part}
                    invalid={errors.part}
                    onChange={(e) => setPart(e.target.value)}
                    options={partOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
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
                  <label className="form-label">Date of Birth*</label>
                  <Calendar
                    name="dob"
                    value={dob}
                    invalid={errors.dateOfBirth}
                    onChange={(e) => {
                      setDOB(e.target.value);
                      setDateOfBirth(dateISOConverter(e.target.value));
                    }}
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Gender*</label>
                  <Dropdown
                    name="gender"
                    value={gender}
                    invalid={errors.gender}
                    onChange={(e) => setGender(e.target.value)}
                    options={genderOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Marital Status*</label>
                  <Dropdown
                    name="maritalStatus"
                    value={maritalStatus}
                    invalid={errors.maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value)}
                    options={maritalStatusOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Nationality*</label>
                  <Dropdown
                    name="nationality"
                    value={nationality}
                    invalid={errors.nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    options={nationalityOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Mobile*</label>
                  <InputText
                    value={mobile}
                    name="mobile"
                    invalid={errors.mobile}
                    placeholder="Enter here"
                    onChange={(e) => setMobile(e.target.value)}
                    maxLength={10}
                    type="Number"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Personal Email ID*</label>
                  <InputText
                    name="personalEmailID"
                    value={personalEmailID}
                    invalid={errors.personalEmailID}
                    placeholder="Email ID"
                    onChange={(e) => setPersonalEmailID(e.target.value)}
                    autoComplete="false"
                  />
                </div>

                <div className="col-md-12 d-flex flex-column">
                  <label className="form-label">Current Address*</label>
                  <InputText
                    name="currentAddress"
                    value={currentAddress}
                    invalid={errors.currentAddress}
                    placeholder="Current Address"
                    style={{ overflowX: "auto", whiteSpace: "nowrap" }}
                    tooltipOptions={{ position: "top" }}
                    onChange={(e) => setCurrentAddress(e.target.value)}
                    autoComplete="false"
                  />
                </div>
              </div>
              <div className="col-12 text-end">
                <button
                  type="submit"
                  className="btn border rounded-1 m-2"
                  onClick={(e) => handelClose(e)}
                >
                  close
                </button>
                <button
                  type="submit"
                  className="btn  btn-dark rounded-1"
                  onClick={(e) => handelSubmit(e)}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <i
                      className="pi pi-spin pi-spinner"
                      style={{ fontSize: "1rem" }}
                    ></i>
                  ) : (
                    "submit"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddEmployee;
