import React, { useEffect, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { AutoComplete } from "primereact/autocomplete";
import { Button } from "primereact/button";
import { useDispatch, useSelector } from "react-redux";
import { setJobDetail } from "../../../../features/Requisition/requisitionSlice";
import { GetDropdown } from "../../../../services/common/commonService";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import Loader from "../../../Loader";

const initialState = {
  jobTitle: "",
  locationID: "",
  workEnvironmentID: "",
  jobShiftID: "",
  postions: "",
  minExp: "",
  maxExp: "",
  expUnit: "",
  expCom: "",
  minDuration: "",
  maxDuration: "",
  durationUnit: "",
  durationComp: "",
  designation: "",
  primarySkill: "",
  secondarySkill: "",
};
const JobDetails = ({ refPos, isEdit, isButton = true, allowedCharsRegex }) => {

  const Posdata = useSelector((state) => state.requisition);
  const dispatch = useDispatch();
  const [expVal, setExpVal] = useState([]);
  const [errorObj, setErrorObj] = useState(initialState);
  const [jobData, setJobData] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [designationOptions, setDesignationOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);
  const [shiftOptions, setShiftOptions] = useState([]);
  const [primarySkillsOptions, setPrimarySkillsOptions] = useState([]);
  const [secondarySkillsOptions, setSecondarySkillsOptions] = useState([]);
  const toast = useRef(null);
  const [showLoader, setShowLoader] = useState(false);
  const isPartner = Posdata.empType.title === 'Partner';
  useEffect(() => {
    setShowLoader(true);
    GetDropdown([
      "Designation",
      "Location",
      "WorkEnviroment",
      "PrimarySkills",
      "SecondarySkills",
      "ManageShift",
    ]).then((data) => {
      setDesignationOptions(
        [...data[0]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      );
      setLocationOptions(
        [...data[1]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      );
      setLevelOptions(
        [...data[2]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      );
      setPrimarySkillsOptions(
        [...data[3]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      );
      setSecondarySkillsOptions(
        [...data[4]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      );
      setShiftOptions(
        [...data[5]].sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        }),
      )
    });
    setShowLoader(false);
  }, [])

  useEffect(() => {

    const patch = {
      maxDuration: Posdata?.empType.title === "Regular" ? "1" : Posdata?.jobRequirements[0].maxDuration,
      minDuration: Posdata?.empType.title === "Regular" ? "1" : Posdata?.jobRequirements[0].minDuration,
      durationUnit: Posdata?.empType.title === "Regular" ? "Year" : Posdata?.jobRequirements[0].durationUnit
    }
    setJobData({
      jobTitle: Posdata?.jobRequirements[0].jobTitle,
      locationID: Posdata?.jobRequirements[0].locationID,
      workEnvironmentID: Posdata?.jobRequirements[0].workEnvironmentID,
      jobShiftID: Posdata?.jobRequirements[0].jobShiftID,
      postions: Posdata?.jobRequirements[0].postions,
      minExp: Posdata?.jobRequirements[0].minExp,
      maxExp: Posdata?.jobRequirements[0].maxExp,
      expUnit: Posdata?.jobRequirements[0].expUnit,
      minDuration: patch.minDuration,
      maxDuration: patch.maxDuration,
      durationUnit: patch.durationUnit,
      designation: Posdata?.jobRequirements[0].designation,
      primarySkill: Posdata?.jobRequirements[0].primarySkill,
      secondarySkill: Posdata?.jobRequirements[0].secondarySkill,
    });

  }, [Posdata, errorObj]);

  const expType = [
    { name: "Year", code: "Year" },
    { name: "Month", code: "Month" },
  ];

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setErrorObj((prev) => ({
      ...prev,
      [name]: "",
    }));
    setJobData((prev) => ({
      ...prev,
      [name]: value,
    }));

    dispatch(setJobDetail({ ...jobData, [name]: value }));
  };
  const [primaryOptions, setPrimaryOptions] = useState([]);
  const [secondaryOptions, setSecondaryOptions] = useState([]);
  const searchPrimarySkills = (event) => {
    let primaryArr = [...primarySkillsOptions];

    setPrimaryOptions(
      primaryArr
        ?.filter((item) =>
          item.title.toLowerCase().includes(event.query.toLowerCase()),
        )
        .sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        })
        .map((item, index) => item.title),
    );
  };
  const searchSecondarySkills = (event) => {
    let primaryArr = [...secondarySkillsOptions];

    setSecondaryOptions(
      primaryArr
        ?.filter((item) =>
          item.title.toLowerCase().includes(event.query.toLowerCase()),
        )
        .sort((a, b) => {
          return a["title"] > b["title"] ? 1 : -1;
        })
        .map((item, index) => item.title),
    );
  };
  useEffect(() => {
    function setExpValue() {
      setExpVal([...Array(41).keys()].map((item) => item));
    }
    setExpValue();
  }, []);
  const JobNextStepperHandler = () => {
    if (!jobData.workEnvironmentID.title) {
      setErrorObj((prev) => ({
        ...prev,
        workEnvironmentID: "error",
      }));
      initialState.workEnvironmentID = "Job Level is mandatory";
    } else initialState.workEnvironmentID = "";
    if (!jobData.jobShiftID.title) {
      setErrorObj((prev) => ({
        ...prev,
        jobShiftID: "error",
      }));
      initialState.jobShiftID = "Job Shift is mandatory";
    } else initialState.jobShiftID = "";

    if (!jobData.jobTitle.trim()) {
      setErrorObj((prev) => ({
        ...prev,
        jobTitle: "error",
      }));
      initialState.jobTitle = "Job Title is mandatory";
    } else if (jobData.jobTitle.trim().length < 3) {
      setErrorObj((prev) => ({
        ...prev,
        jobTitle: "error",
      }));
      initialState.jobTitle =
        "Job Title length should be min. 3 and Max. 100 charactor long";
    } else if (!allowedCharsRegex.test(jobData.jobTitle.trim())) {
      setErrorObj((prev) => ({
        ...prev,
        jobTitle: "error",
      }));

      initialState.jobTitle =
        "Only (@&._-()) special char. are allowed in Job Title";
    } else initialState.jobTitle = "";
    if (!jobData.designation.title) {
      setErrorObj((prev) => ({
        ...prev,
        designation: "error",
      }));
      initialState.designation = "Designation is mandatory";
    } else initialState.designation = "";
    if (!jobData.locationID.title) {
      setErrorObj((prev) => ({
        ...prev,
        locationID: "error",
      }));
      initialState.locationID = "Location is mandatory";
    } else initialState.locationID = "";
    if (jobData.primarySkill.length === 0) {
      setErrorObj((prev) => ({
        ...prev,
        primarySkill: "error",
      }));
      initialState.primarySkill = "Primary skill is mandatory";
    } else if (
      jobData.primarySkill.filter((item) => !allowedCharsRegex.test(item))
        .length > 0
    ) {
      setErrorObj((prev) => ({
        ...prev,
        primarySkill: "error",
      }));

      initialState.primarySkill =
        "Only (@#&._-()) special char. are allowed in Primary skill";
    } else initialState.primarySkill = "";
    if (jobData.secondarySkill.length === 0) {
      setErrorObj((prev) => ({
        ...prev,
        secondarySkill: "error",
      }));
      initialState.secondarySkill = "Secondary Skill is mandatory";
    } else if (
      jobData.secondarySkill.filter((item) => !allowedCharsRegex.test(item))
        .length > 0
    ) {
      setErrorObj((prev) => ({
        ...prev,
        secondarySkill: "error",
      }));

      initialState.secondarySkill =
        "Only (@#&._-()) special char. are allowed in Secondary skill";
    } else initialState.secondarySkill = "";

    if (jobData.minExp.toString() === "[object Object]") {
      setErrorObj((prev) => ({
        ...prev,
        minExp: "error",
      }));
      initialState.minExp = "Min. Experience is mandatory";
    } else initialState.minExp = "";
    if (jobData.maxExp.toString() === "[object Object]") {
      setErrorObj((prev) => ({
        ...prev,
        maxExp: "error",
      }));
      initialState.maxExp = "Max. Experience is mandatory";
    } else initialState.maxExp = "";
    if (!jobData.expUnit.name) {
      setErrorObj((prev) => ({
        ...prev,

        expUnit: "error",
      }));
      initialState.expUnit = "Experience type is mandatory";
    } else initialState.expUnit = "";
    if (jobData.minExp > jobData.maxExp) {
      setErrorObj((prev) => ({
        ...prev,

        expCom: "error",
      }));
      initialState.expCom =
        "Max. Experience should be greater than min. Experience";
    } else {
      initialState.expCom = "";
    }

    if (isPartner) {
      if (jobData.minDuration === "" || jobData.minDuration <= 0) {
        setErrorObj((prev) => ({
          ...prev,
          minDuration: "error",
        }));
        initialState.minDuration = "Min. duration is mandatory";
      } else initialState.minDuration = "";
      if (jobData.maxDuration === "" || jobData.maxDuration <= 0) {
        setErrorObj((prev) => ({
          ...prev,

          maxDuration: "error",
        }));
        initialState.maxDuration = "Max. duration is mandatory";
      } else initialState.maxDuration = "";
      if (!jobData.durationUnit.name) {
        setErrorObj((prev) => ({
          ...prev,

          durationUnit: "error",
        }));
        initialState.durationUnit = "Duration type is mandatory";
      } else initialState.durationUnit = "";
      if (jobData.minDuration > jobData.maxDuration) {
        setErrorObj((prev) => ({
          ...prev,

          durationComp: "error",
        }));
        initialState.durationComp =
          "Max. duration should be greater than min. duration";
      } else {
        initialState.durationComp = "";
      }
    }
    // end by Pradeep Kumar

    if (jobData.postions === "" || jobData.postions <= 0) {
      setErrorObj((prev) => ({
        ...prev,
        postions: "error",
      }));
      initialState.postions = "Position is mandatory";
    } else initialState.postions = "";

    if (
      initialState.workEnvironmentID !== "" ||
      initialState.jobShiftID !== "" ||
      initialState.jobTitle !== "" ||
      initialState.designation !== "" ||
      initialState.locationID !== "" ||
      initialState.primarySkill !== "" ||
      initialState.secondarySkill !== "" ||
      initialState.minExp !== "" ||
      initialState.maxExp !== "" ||
      initialState.expUnit !== "" ||
      initialState.expCom !== "" ||
      initialState.minDuration !== "" ||
      initialState.maxDuration !== "" ||
      initialState.durationUnit !== "" ||
      initialState.durationComp !== "" ||
      initialState.postions !== ""
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              {initialState.workEnvironmentID && (
                <li>{initialState.workEnvironmentID}</li>
              )}
              {initialState.jobShiftID && <li>{initialState.jobShiftID}</li>}
              {initialState.jobTitle && <li>{initialState.jobTitle}</li>}
              {initialState.designation && <li>{initialState.designation}</li>}
              {initialState.locationID && <li>{initialState.locationID}</li>}
              {initialState.primarySkill && (
                <li>{initialState.primarySkill}</li>
              )}
              {initialState.secondarySkill && (
                <li>{initialState.secondarySkill}</li>
              )}
              {initialState.minExp && <li>{initialState.minExp}</li>}
              {initialState.maxExp && <li>{initialState.maxExp}</li>}
              {initialState.expUnit && <li>{initialState.expUnit}</li>}
              {initialState.expCom && <li>{initialState.expCom}</li>}

              {initialState.minDuration && <li>{initialState.minDuration}</li>}
              {initialState.maxDuration && <li>{initialState.maxDuration}</li>}
              {initialState.durationUnit && (
                <li>{initialState.durationUnit}</li>
              )}
              {initialState.durationComp && (
                <li>{initialState.durationComp}</li>
              )}
              {initialState.postions && <li>{initialState.postions}</li>}
            </ul>
          </div>
        ),
        life: 3000,
      });

      return;
    }
    refPos.current.nextCallback();
  };
  const scriptRegex = /&lt;script.*?&gt.*?&lt;\/script&gt/gi;
  const handleKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab") && e.target.value.trim()) {
      const value = e.target.value.trim();
      if (scriptRegex.test(value) || /<script.*?>.*?<\/script>/gi.test(value)) {
        toast.current.show({
          severity: "Warning",
          summary: "Confirmed",
          detail: "Potentially harmful content detected in PrimarySkill!",
          life: 3000,
        });
      } else {
        addPSkill(e.target.value.trim());
        e.target.value = "";
      }
    }
  };

  const addPSkill = (skill) => {
    if (skill && !jobData.primarySkill.includes(skill)) {
      dispatch(
        setJobDetail({
          ...jobData,
          primarySkill: [...jobData.primarySkill, skill],
        }),
      );
    }
  };
  const handleSecondaryKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab") && e.target.value.trim()) {
      const value = e.target.value.trim();
      if (scriptRegex.test(value) || /<script.*?>.*?<\/script>/gi.test(value)) {
        toast.current.show({
          severity: "Warning",
          summary: "Confirmed",
          detail: "Potentially harmful content detected in SecondarySkill!",
          life: 3000,
        });
      } else {
        addSecSkill(e.target.value.trim());
        e.target.value = "";
      }
    }
  };
  const addSecSkill = (skill) => {
    if (skill && !jobData.secondarySkill.includes(skill)) {
      dispatch(
        setJobDetail({
          ...jobData,
          secondarySkill: [...jobData.secondarySkill, skill],
        }),
      );
    }
  };
  return (
    <>
      {" "}
      {showLoader && <Loader />}
      <Toast ref={toast} />
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-top gx-2 gy-3">
                <div className="col-md-3 d-flex flex-column">
                  <div className="row gx-2  justify-content-between">
                    <div className="col d-flex flex-column">
                      <label className="form-label">Job Level *</label>
                      <Dropdown
                        required
                        name="workEnvironmentID"
                        value={jobData.workEnvironmentID}
                        invalid={errorObj.workEnvironmentID}
                        onChange={handleInputChange}
                        options={levelOptions}
                        optionLabel="title"
                        placeholder="Select Job Level"
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col d-flex flex-column">
                      <label className="form-label">Job Shift *</label>
                      <Dropdown
                        required
                        name="jobShiftID"
                        value={jobData.jobShiftID}
                        invalid={errorObj.jobShiftID}
                        onChange={handleInputChange}
                        options={shiftOptions}
                        optionLabel="title"
                        placeholder="Select Job Shift"
                        disabled={isEdit}
                      />
                    </div>
                  </div>

                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Job Title *</label>
                  <InputText
                    required
                    name="jobTitle"
                    value={jobData.jobTitle}
                    invalid={errorObj.jobTitle}
                    placeholder="Enter title"
                    onChange={handleInputChange}
                    disabled={isEdit}
                    maxLength={100}
                    minLength={3}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Designation *</label>
                  <Dropdown
                    required
                    name="designation"
                    value={jobData.designation}
                    invalid={errorObj.designation}
                    onChange={handleInputChange}
                    options={designationOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select Designation"
                    disabled={isEdit}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Location *</label>
                  <Dropdown
                    name="locationID"
                    value={jobData.locationID}
                    required
                    invalid={errorObj.locationID ?? ""}
                    onChange={handleInputChange}
                    options={locationOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select Location"
                    disabled={isEdit}
                  />
                </div>
                <div className="col-12 d-flex flex-column">
                  <div className="row">
                    <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                      <label className="form-label">Primary Skills *</label>
                      <AutoComplete
                        required
                        value={jobData?.primarySkill}
                        name="primarySkill"
                        multiple
                        invalid={errorObj.primarySkill}
                        completeMethod={searchPrimarySkills}
                        suggestions={primaryOptions}
                        onChange={handleInputChange}
                        disabled={isEdit}
                        onSelect={(e) => addPSkill(e.value)}
                        onKeyDown={handleKeyDown}
                      />
                    </div>
                    <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                      <label className="form-label">Secondary Skills *</label>
                      <AutoComplete
                        required
                        value={jobData?.secondarySkill}
                        name="secondarySkill"
                        multiple
                        invalid={errorObj.secondarySkill}
                        completeMethod={searchSecondarySkills}
                        suggestions={secondaryOptions}
                        onChange={handleInputChange}
                        disabled={isEdit}
                        onSelect={(e) => addSecSkill(e.value)}
                        onKeyDown={handleSecondaryKeyDown}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Experience Range *</label>
                  <div className="row align-items-end g-2">
                    <div className="col-md-4 d-flex flex-column">
                      <Dropdown
                        required
                        value={jobData.minExp}
                        name="minExp"
                        invalid={errorObj.minExp}
                        onChange={handleInputChange}
                        options={expVal}
                        optionLabel="name"
                        placeholder="From"
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-md-4 d-flex flex-column">
                      <Dropdown
                        required
                        value={jobData.maxExp}
                        name="maxExp"
                        onChange={handleInputChange}
                        options={expVal}
                        optionLabel="name"
                        invalid={errorObj.maxExp}
                        placeholder="To"
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-md-4 d-flex flex-column">
                      <Dropdown
                        required
                        value={jobData.expUnit}
                        name="expUnit"
                        invalid={errorObj.expUnit}
                        onChange={handleInputChange}
                        options={expType}
                        optionLabel="name"
                        placeholder="Select"
                        disabled={isEdit}
                      />
                    </div>
                  </div>
                </div>
                {isPartner && <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Project Duration *</label>
                  <div className="row align-items-end g-2">
                    <div className="col-md-4 d-flex flex-column">
                      <InputText
                        required
                        type="text"
                        pattern="[0-9]"
                        inputMode="numeric"
                        min={1}
                        max={10}
                        value={jobData.minDuration}
                        name="minDuration"
                        invalid={errorObj.minDuration}
                        placeholder="From Duration"
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^\d*$/.test(val) && /^\d{0,2}$/.test(val)) {
                            handleInputChange(e);
                          }
                        }}
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-md-4 d-flex flex-column">
                      <InputText
                        required
                        type="text"
                        pattern="[0-9]"
                        inputMode="numeric"
                        min={1}
                        max={10}
                        value={jobData.maxDuration}
                        name="maxDuration"
                        invalid={errorObj.maxDuration}
                        placeholder="To Duration"
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^\d*$/.test(val) && /^\d{0,2}$/.test(val)) {
                            handleInputChange(e);
                          }
                        }}
                        disabled={isEdit}
                      />
                    </div>
                    <div className="col-md-4 d-flex flex-column">
                      <Dropdown
                        value={jobData.durationUnit}
                        name="durationUnit"
                        onChange={handleInputChange}
                        options={expType}
                        optionLabel="name"
                        invalid={errorObj.durationUnit}
                        placeholder="Select Duration type"
                        disabled={isEdit}
                      />
                    </div>
                  </div>
                </div>
                }
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">No. Of Position *</label>
                  <InputText
                    type="text"
                    pattern="[0-9]"
                    inputMode="numeric"
                    name="postions"
                    min={1}
                    max={10}
                    required
                    value={jobData.postions}
                    invalid={errorObj.postions}
                    placeholder="Enter position"
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^\d*$/.test(val) && /^\d{0,2}$/.test(val)) {
                        handleInputChange(e);
                      }
                    }}
                    disabled={isEdit}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        {isButton && (
          <div className="d-flex p-3 justify-content-end">
            <Button
              label="Back"
              className="me-2"
              size="small"
              outlined
              severity="secondary"
              icon="pi pi-arrow-left"
              onClick={() => refPos.current.prevCallback()}
            />
            <Button
              label="Next"
              size="small"
              icon="pi pi-arrow-right"
              severity="secondary"
              onClick={JobNextStepperHandler}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default JobDetails;
