import { useState, useEffect, useRef } from "react";
import { Dropdown } from "primereact/dropdown";
import { AutoComplete } from "primereact/autocomplete";
import { Button } from "primereact/button";
import { GetDropdown } from "../../../services/common/commonService";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { GetVendorsByJobId } from "../../../services/pmg/pmgServices";
import { useSelector } from "react-redux";
import Form from "react-bootstrap/Form";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";


let dropdownPromise = null;
const getDropdownData = async () => {
  if (!dropdownPromise) {
    dropdownPromise = await GetDropdown(["Location", "PrimarySkills"])
      .catch((err) => { dropdownPromise = null;});
    if(!dropdownPromise[0] || !dropdownPromise[1])dropdownPromise=null;
  }
  return dropdownPromise;
};
const AddProfileForm = ({ onSubmit, isLoading, setIsLoading, jobcode }) => {
  const role = useSelector((state) => state.auth.currentRole);
  const fileInputRef = useRef(null);
  const initialState = {
    FullName: "",
    Phone: "",
    Email: "",
    Location: "",
    Experience: "",
    RelevantExperience: "",
    ExperienceUnit: "",
    NoticePeriod: "",
    NoticePeriodUnit: "",
    RateCard: "",
    Vendor: "",
    Skills: "",
    Resume: "",
  };
  const formInitialState = {
    FullName: "",
    Phone: "",
    Email: "",
    Location: "",
    Experience: "",
    RelevantExperience: "",
    ExperienceUnit: { name: "Year", code: "Year" },
    NoticePeriod: "",
    NoticePeriodUnit: { name: "Day", code: "Day" },
    RateCard: "",
    Vendor: "",
    Skills: "",
    Resume: "",
  };

  const [errorObj, setErrorObj] = useState(initialState);
  const [profileData, setProfileData] = useState(formInitialState);
  const [locationOptions, setLocationOptions] = useState([]);
  const [primarySkillsOptions, setPrimarySkillsOptions] = useState([]);
  const [vendorList, setVendorList] = useState([]);
  const toast = useRef(null);
  useEffect(() => {
    getDropdownData().then((data) => {
      setLocationOptions(data[0]);
      setPrimarySkillsOptions(data[1].map((item) => item.title));
    });
  }, []);

  useEffect(() => {
    if (jobcode && role === "PMG") fetchVendorList();
  }, [jobcode, role]);

  const fetchVendorList = async () => {
    setIsLoading(true);
    try {
      const data = await GetVendorsByJobId(jobcode);
      // const newArray = { id: "0", title: "Other" };
      setVendorList([...data]);
      setErrorObj(initialState);
    } catch (err) {
      setErrorObj("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const expType = [{ name: "Year", code: "Year" }];
  const noticeType = [{ name: "Day", code: "Day" }];

  const handleInputChange = (event) => {
    setErrorObj(initialState);

    const { name, value } = event.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setErrorObj(initialState);
      setProfileData((prev) => ({
        ...prev,
        Resume: file,
      }));
    }
  };

  const [primaryOptions, setPrimaryOptions] = useState([]);
  const searchPrimarySkills = (event) => {
    let primaryArr = [...primarySkillsOptions];

    setPrimaryOptions(
      primaryArr
        .filter(
          (item) =>
            item.toLowerCase().includes(event.query.toLowerCase()) &&
            !profileData.Skills.includes(item)
        )
        .sort((a, b) => {
          return a > b ? 1 : -1;
        })
    );
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value.trim()) {
      e.preventDefault();
      addSkill(e.target.value.trim());
      e.target.value = "";
    }
  };

  const addSkill = (skill) => {
    if (skill && !profileData.Skills.includes(skill)) {
      setProfileData((prev) => ({
        ...prev,
        Skills: [...profileData.Skills, skill],
      }));
    }
  };

  const handleAddProfile = async (e) => {
    e.preventDefault();

    if (!profileData.FullName.trim()) {
      setErrorObj((prev) => ({
        ...prev,
        FullName: "error",
      }));
      initialState.FullName = "Full Name is mandatory!!";
    } else if (profileData.FullName.trim().length > 100) {
      setErrorObj((prev) => ({
        ...prev,
        FullName: "error",
      }));
      initialState.FullName = "Name is too long!!";
    }
    if (!profileData.Phone || profileData.Phone === null) {
      setErrorObj((prev) => ({
        ...prev,
        Phone: "error",
      }));
      initialState.Phone = "Phone is mandatory!!";
    } else if (profileData.Phone.toString().length > 10) {
      setErrorObj((prev) => ({
        ...prev,
        Phone: "error",
      }));
      initialState.Phone = "Phone cannot be more than 10 digits!!";
    }
    if (profileData.Email === "") {
      setErrorObj((prev) => ({
        ...prev,
        Email: "error",
      }));
      initialState.Email = "Email is mandatory!!";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.Email)) {
      setErrorObj((prev) => ({
        ...prev,
        Email: "error",
      }));
      initialState.Email = "Please enter valid email!!";
    } else if (profileData.Email.length > 100) {
      setErrorObj((prev) => ({
        ...prev,
        Email: "error",
      }));
      initialState.Email = "Email is too long!!";
    }

    if (profileData.Location === "") {
      setErrorObj((prev) => ({
        ...prev,
        Location: "error",
      }));
      initialState.Location = "Location is mandatory!!";
    }
    if (profileData?.Experience == null || profileData?.Experience === "") {
      setErrorObj((prev) => ({
        ...prev,
        Experience: "error",
      }));
      initialState.Experience = "Total Experience is mandatory!!";
    }
    if (
      profileData?.RelevantExperience == null ||
      profileData?.RelevantExperience === ""
    ) {
      setErrorObj((prev) => ({
        ...prev,
        RelevantExperience: "error",
      }));
      initialState.RelevantExperience = "Relevant Experience is mandatory!!";
    } else if (profileData.Experience < profileData.RelevantExperience) {
      setErrorObj((prev) => ({
        ...prev,
        RelevantExperience: "error",
      }));
      initialState.RelevantExperience =
        "Relevant experience should be less than or equal to total experience!!";
    }
    if (!profileData.ExperienceUnit) {
      setErrorObj((prev) => ({
        ...prev,
        ExperienceUnit: "error",
      }));
      initialState.ExperienceUnit = "Experience Unit is mandatory!!";
    }
    if (profileData?.NoticePeriod == null || profileData?.NoticePeriod === "") {
      setErrorObj((prev) => ({
        ...prev,
        NoticePeriod: "error",
      }));
      initialState.NoticePeriod = "Notice Period is mandatory!!";
    }
    if (!profileData.NoticePeriodUnit) {
      setErrorObj((prev) => ({
        ...prev,
        NoticePeriodUnit: "error",
      }));
      initialState.NoticePeriodUnit = "Notice Period Unit is mandatory!!";
    }
    if (!profileData.RateCard || profileData.RateCard === null) {
      setErrorObj((prev) => ({
        ...prev,
        RateCard: "error",
      }));
      initialState.RateCard = "RateCard is mandatory!!";
    }
    if (profileData.Vendor === "" && role === "PMG") {
      setErrorObj((prev) => ({
        ...prev,
        Vendor: "error",
      }));
      initialState.Vendor = "Vendor is mandatory!!";
    }

    // if (profileData.Skills==null || profileData.Skills === "") {
    //   setErrorObj((prev) => ({
    //     ...prev,
    //     Skills: "error",
    //   }));
    //   initialState.Skills = "Skills is mandatory!!";
    // }
    if (profileData.Resume == null || profileData.Resume === "") {
      setErrorObj((prev) => ({
        ...prev,
        Resume: "error",
      }));
      initialState.Resume = "Resume is mandatory!!";
    }
    if (
      initialState.FullName !== "" ||
      initialState.Email !== "" ||
      initialState.Phone !== "" ||
      initialState.Location !== "" ||
      initialState.Experience !== "" ||
      initialState.RelevantExperience !== "" ||
      initialState.ExperienceUnit !== "" ||
      initialState.RateCard !== "" ||
      initialState.Vendor !== "" ||
      initialState.NoticePeriod !== "" ||
      initialState.NoticePeriodUnit !== "" ||
      initialState.Skills !== "" ||
      initialState.Resume !== ""
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              {initialState.FullName && <li>{initialState.FullName}</li>}
              {initialState.Phone && <li>{initialState.Phone}</li>}
              {initialState.Email && <li>{initialState.Email}</li>}

              {initialState.Location && <li>{initialState.Location}</li>}
              {initialState.Experience && <li>{initialState.Experience}</li>}
              {initialState.RelevantExperience && (
                <li>{initialState.RelevantExperience}</li>
              )}
              {initialState.ExperienceUnit && (
                <li>{initialState.ExperienceUnit}</li>
              )}
              {initialState.NoticePeriod && (
                <li>{initialState.NoticePeriod}</li>
              )}
              {initialState.NoticePeriodUnit && (
                <li>{initialState.NoticePeriodUnit}</li>
              )}
              {initialState.RateCard && <li>{initialState.RateCard}</li>}
              {initialState.Vendor && <li>{initialState.Vendor}</li>}
              {initialState.Skills && <li>{initialState.Skills}</li>}
              {initialState.Resume && <li>{initialState.Resume}</li>}
            </ul>
          </div>
        ),
        life: 3000,
      });
      return;
    }
    const accept = async () => {
      let resp = await onSubmit(profileData);
      if (resp === "Success") {
        setProfileData(formInitialState);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    confirmDialog({
      message: "Are you sure you all detail of the profile is correct?",
      header: "Confirmation",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
      accept,
    });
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
                  <label className="form-label">Full Name*</label>
                  <InputText
                    name="FullName"
                    value={profileData.FullName}
                    invalid={errorObj.FullName}
                    placeholder="Enter full name"
                    onChange={handleInputChange}
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Phone*</label>
                  <InputNumber
                    name="Phone"
                    value={profileData.Phone}
                    invalid={errorObj.Phone}
                    placeholder="Enter contact number"
                    onValueChange={handleInputChange}
                    useGrouping={false}
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Email*</label>
                  <InputText
                    name="Email"
                    value={profileData.Email}
                    invalid={errorObj.Email}
                    placeholder="Enter email"
                    onChange={handleInputChange}
                    autoComplete="off"
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label"> Candidate Location*</label>
                  <Dropdown
                    name="Location"
                    value={profileData.Location}
                    invalid={errorObj.Location ?? ""}
                    onChange={handleInputChange}
                    options={locationOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select Location"
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <div className="row align-items-end g-2">
                    <div className="col-md-4 autoColoumn">
                      <label className="form-label">Total Exp*</label>
                      <InputNumber
                        value={profileData.Experience}
                        name="Experience"
                        invalid={errorObj.Experience}
                        onValueChange={handleInputChange}
                        mode="decimal"
                        min={0}
                        max={99.99}
                        step={0.01}
                        maxFractionDigits={2}
                        placeholder="Total Exp."
                        autoComplete="off"
                      />
                    </div>

                    <div className="col-md-8 d-flex flex-column autoColoumn">
                      <label className="form-label">Relevant Exp*</label>
                      <div className="row align-items-end g-2">
                        <div className="col-md-6 d-flex flex-column autoColoumn">
                          <InputNumber
                            value={profileData.RelevantExperience}
                            name="RelevantExperience"
                            invalid={errorObj.RelevantExperience}
                            onValueChange={handleInputChange}
                            min={0}
                            max={99.99}
                            step={0.01}
                            maxFractionDigits={2}
                            placeholder="Relev Exp."
                            autoComplete="off"
                          />
                        </div>
                        <div className="col-md-6 d-flex flex-column autoColoumn">
                          <Dropdown
                            value={profileData.ExperienceUnit}
                            name="ExperienceUnit"
                            invalid={errorObj.ExperienceUnit}
                            onChange={handleInputChange}
                            options={expType}
                            optionLabel="name"
                            placeholder="Select"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-3 d-flex flex-column autoColoumn">
                  <label className="form-label">Notice Period*</label>
                  <div className="row align-items-end g-2">
                    <div className="col-md-6 d-flex flex-column autoColoumn">
                      <InputNumber
                        value={profileData.NoticePeriod}
                        name="NoticePeriod"
                        invalid={errorObj.NoticePeriod}
                        placeholder="Enter here"
                        onValueChange={handleInputChange}
                        min={0}
                        max={120}
                        step={1}
                        autoComplete="off"
                      />
                    </div>
                    <div className="col-md-6 d-flex flex-column autoColoumn">
                      <Dropdown
                        value={profileData.NoticePeriodUnit}
                        name="NoticePeriodUnit"
                        onChange={handleInputChange}
                        options={noticeType}
                        optionLabel="name"
                        invalid={errorObj.NoticePeriodUnit}
                        placeholder="Select notice period type"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-md-3 d-flex flex-column autoColoumn">
                  <label className="form-label">Rate card*</label>
                  <InputNumber
                    name="RateCard"
                    value={profileData.RateCard}
                    invalid={errorObj.RateCard}
                    min={0}
                    placeholder="Enter rate card"
                    onValueChange={handleInputChange}
                    autoComplete="off"
                  />
                </div>
                {role === "PMG" && (
                  <div className="col-md-3 d-flex flex-column autoColoumn">
                    <label className="form-label">Vendor*</label>
                    <Dropdown
                      name="Vendor"
                      value={profileData.Vendor}
                      invalid={errorObj.Vendor ?? ""}
                      onChange={handleInputChange}
                      options={vendorList}
                      optionLabel="title"
                      filter
                      placeholder="Select Vendor"
                    />
                  </div>
                )}

                <div className="col-12 d-flex flex-column autoColoumn">
                  <div className="row align-items-end">
                    <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                      <label className="form-label">Skills</label>
                      <AutoComplete
                        value={profileData.Skills}
                        name="Skills"
                        multiple
                        invalid={errorObj.Skills}
                        completeMethod={searchPrimarySkills}
                        suggestions={primaryOptions}
                        onChange={handleInputChange}
                        onSelect={(e) => addSkill(e.value)}
                        onKeyDown={handleKeyDown}
                      />
                    </div>
                    <div className="col-auto d-flex flex-column autoColoumn">
                      <label className="form-label">Resume*</label>
                      <Form.Control
                        type="file"
                        name="attachement"
                        invalid={errorObj.Resume}
                        onChange={handleFileChange}
                        ref={fileInputRef}
                      />
                    </div>
                    <div className="col-auto text-end autoColoumn">
                      <Button
                        label="Add Profile"
                        size="small"
                        severity="secondary"
                        onClick={handleAddProfile}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AddProfileForm;
