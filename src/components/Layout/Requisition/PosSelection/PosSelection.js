import React, { useEffect, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { GetDropdown } from "../../../../services/common/commonService";
import { setPosDetail } from "../../../../features/Requisition/requisitionSlice";
import { useDispatch, useSelector } from "react-redux";
import Form from "react-bootstrap/Form";
import { Link } from "react-router-dom";
import { DownloadJobAttachment } from "../../../../services/Requisition/RequisitionServices";
import { Toast } from "primereact/toast";
import Loader from "../../../Loader";

const initState = {
  requestType: "",
  department: "",
  requitionTitle: "",
  project: "",
  empType: "",
  attachment: "",
  peNumber: "",
};

const PosSelection = ({
  refPos,
  isEdit,
  isButton = true,
  allowedCharsRegex,
}) => {
  const fileRef = useRef(null);
  const toast = useRef(null);
  const [formData, setFormData] = useState(initState);
  const dispatch = useDispatch();
  const Posdata = useSelector((state) => state.requisition);
  console.log("Redux state: ", Posdata);

  useEffect(() => {
    setFormData({
      requestType: Posdata.requestType
        ? Posdata.requestType
        : { id: "1", title: "New" },
      department: Posdata.department,
      requitionTitle: Posdata.requitionTitle,
      project: Posdata.project,
      empType: Posdata.empType,
      peNumber: Posdata.peNumber,
      attachment: Posdata.attachment,
    });
    if (Posdata.attachment && typeof Posdata.attachment === "string")
      document.getElementsByName("attachement")[0].value = "";
  }, [Posdata]);

  const [errorObj, setErrorObj] = useState(initState);
  const [showLoader, setShowLoader] = useState(false);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [employeeTypeOptions, setEmployeeTypeOptions] = useState([]);
  const [reqType, setReqType] = useState([]);
  const isPartner = Posdata?.empType.title === "Partner";
  useEffect(() => {
    setShowLoader(true);
    GetDropdown(["Department", "Project", "EmployeeType", "RequestType"]).then(
      (data) => {
        if (!data || data.length === 0) {
          console.error("Dropdown data is empty");
          return;
        }
        const dept = Array.isArray(data[0])
          ? [...data[0]].sort((a, b) =>
            (a?.title || "").localeCompare(b?.title || "")
          )
          : [];
        setDepartmentOptions(dept);

        setProjectOptions(
          [...data[1]]?.sort((a, b) => {
            return a["title"] > b["title"] ? 1 : -1;
          }),
        );
        setEmployeeTypeOptions(
          [...data[2]]?.sort((a, b) => {
            return a["title"] > b["title"] ? 1 : -1;
          }),
        );
        setReqType(
          [...data[3]]?.sort((a, b) => {
            return a["title"] > b["title"] ? 1 : -1;
          }),
        );
      },
    );
    setShowLoader(false);
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setErrorObj((prev) => ({
      ...prev,
      [name]: "",
    }));

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    dispatch(setPosDetail({ ...formData, [name]: value }));
  };

  const handleInputChangeEmpType = (event) => {
    const { name, value } = event.target;
    setErrorObj((prev) => ({
      ...prev,
      [name]: "",
    }));

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    let patch = {
      peNumber: 'PE-TEST001'
    }
    if (event.target.value.title === "Partner") {
      //setIsPartner(true);
      patch.peNumber = "";
    }
    else {
      //setIsPartner(false);
    }
    dispatch(setPosDetail({ ...formData, ...patch, [name]: value }));
  };





  const PosNextStepperHandler = () => {
    if (!formData.requestType) {
      setErrorObj((prev) => ({
        ...prev,
        requestType: "error",
      }));
      initState.requestType = "Request Type is mandatory";
    } else initState.requestType = "";
    if (!formData.requitionTitle.trim()) {
      setErrorObj((prev) => ({
        ...prev,
        requitionTitle: "error",
      }));
      initState.requitionTitle = "Requisition Title is mandatory";
    } else if (formData.requitionTitle.trim().length < 3) {
      setErrorObj((prev) => ({
        ...prev,
        requitionTitle: "error",
      }));
      initState.requitionTitle =
        "Requisition Title length should be min. 3 char. and Max. 100 char long";
    } else if (!allowedCharsRegex.test(formData.requitionTitle.trim())) {
      setErrorObj((prev) => ({
        ...prev,
        requitionTitle: "error",
      }));
      initState.requitionTitle =
        "Only (@&._-) special char. are allowed in Requisition Title";
    } else initState.requitionTitle = "";
    if (formData.project === "") {
      setErrorObj((prev) => ({
        ...prev,
        project: "error",
      }));
      initState.project = "Project Name is mandatory";
    } else initState.project = "";
    if (!formData.empType) {
      setErrorObj((prev) => ({
        ...prev,
        empType: "error",
      }));
      initState.empType = "Employee type is mandatory";
    } else initState.empType = "";
    if (!formData.department) {
      setErrorObj((prev) => ({
        ...prev,
        department: "error",
      }));
      initState.department = "Department is mandatory";
    } else initState.department = "";
    if (isPartner) {
      if (!formData.peNumber) {
        setErrorObj((prev) => ({
          ...prev,
          peNumber: "error",
        }));
        initState.peNumber = "PE Number is mandatory";
      } else initState.peNumber = "";

    }
    if (isPartner) {
      if (initState.requestType !== "" || initState.requitionTitle !== "" || initState.project !== "" || initState.empType !== "" ||
        initState.department !== "" || initState.peNumber !== "") {
        toast.current.show({
          severity: "error",
          summary: "Required Fields",
          content: () => (
            <div className="p-toast-message-content" style={{ width: "100%" }}>
              <ul>
                {initState.requestType && <li>{initState.requestType}</li>}
                {initState.requitionTitle && <li>{initState.requitionTitle}</li>}
                {initState.project && <li>{initState.project}</li>}
                {initState.empType && <li>{initState.empType}</li>}
                {initState.department && <li>{initState.department}</li>}
                {isPartner && initState.peNumber && <li>{initState.peNumber}</li>}
              </ul>
            </div>
          ),
          life: 30000,
        });
        return;
      }
    }
    else {
      if (initState.requestType !== "" || initState.requitionTitle !== "" ||
        initState.project !== "" || initState.empType !== "" || initState.department !== "") {
        toast.current.show({
          severity: "error",
          summary: "Required Fields",
          content: () => (
            <div className="p-toast-message-content" style={{ width: "100%" }}>
              <ul>
                {initState.requestType && <li>{initState.requestType}</li>}
                {initState.requitionTitle && <li>{initState.requitionTitle}</li>}
                {initState.project && <li>{initState.project}</li>}
                {initState.empType && <li>{initState.empType}</li>}
                {initState.department && <li>{initState.department}</li>}

              </ul>
            </div>
          ),
          life: 30000,
        });
        return;
      }

    }
    refPos.current.nextCallback();
  };
  const handleFileChange = (e) => {
    const allowedFileExt = ["docx", "pdf"];
    const file = e.target.files[0];
    if (file) {
      const fileExt = file.name.split(".").pop().toLowerCase();
      if (allowedFileExt.includes(fileExt)) {
        setFormData((prev) => ({
          ...prev,
          attachment: file,
        }));
        dispatch(setPosDetail({ ...formData, attachment: file }));
      } else {
        fileRef.current.value = "";
        setFormData((prev) => ({
          ...prev,
          attachment: "",
        }));
        dispatch(setPosDetail({ ...formData, attachment: "" }));
        toast.current.show({
          severity: "info",
          summary: "info",
          detail: `Invalid file type. Allowed types:${allowedFileExt.join(",")}`,
          life: 3000,
        });
      }
    }
  };
  const handelDownload = async (filename) => {
    setShowLoader(true);

    const result = await DownloadJobAttachment(filename);
    if (result == null) return;
    const url = window.URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowLoader(false);
  };
  return (
    <>
      {showLoader && <Loader />}
      <Toast ref={toast} />
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end gx-2 gy-3">
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Requisition Type *</label>
                  <Dropdown
                    required
                    name="requestType"
                    value={formData.requestType}
                    invalid={errorObj.requestType}
                    onChange={handleInputChange}
                    options={reqType}
                    optionLabel="title"
                    placeholder="Select Requisition Type"
                    disabled={isEdit}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Requisition Title *</label>
                  <InputText
                    required
                    name="requitionTitle"
                    maxLength={100}
                    type="text"
                    value={formData.requitionTitle}
                    invalid={errorObj.requitionTitle}
                    onChange={handleInputChange}
                    disabled={isEdit}
                  />
                </div>

                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Project Name *</label>
                  <Dropdown
                    required
                    loading={!projectOptions}
                    name="project"
                    value={formData.project}
                    invalid={errorObj.project}
                    onChange={handleInputChange}
                    options={projectOptions}
                    optionLabel="title"
                    filter
                    placeholder={
                      !projectOptions ? "Loading...." : "Select Project"
                    }
                    disabled={isEdit}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Employee Type *</label>
                  <Dropdown
                    required
                    name="empType"
                    value={formData.empType}
                    invalid={errorObj.empType}
                    onChange={handleInputChangeEmpType}
                    options={employeeTypeOptions}
                    optionLabel="title"
                    placeholder="Select Employee Type"
                    disabled={isEdit}
                  />
                </div>
                <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">Department *</label>
                  <Dropdown
                    required
                    name="department"
                    value={formData.department}
                    invalid={errorObj.department}
                    onChange={handleInputChange}
                    options={departmentOptions}
                    optionLabel="title"
                    filter
                    placeholder="Select Department"
                    disabled={isEdit}
                  />
                </div>
                {isPartner && <div className="col-md-3 d-flex flex-column">
                  <label className="form-label">PE Number *</label>
                  <InputText
                    required
                    name="peNumber"
                    maxLength={100}
                    type="text"
                    value={formData.peNumber}
                    invalid={errorObj.peNumber}
                    onChange={handleInputChange}
                    disabled={isEdit}
                  />
                </div>

                }

                <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                  <label className="form-label">
                    Attach Internal Approval / Client PO
                  </label>
                  <Form.Control
                    type="file"
                    name="attachement"
                    onChange={handleFileChange}
                    disabled={isEdit}
                    value={formData.attachement}
                    ref={fileRef}
                    accept=".pdf,.docx"
                  />
                  {Posdata.attachment &&
                    typeof Posdata.attachment === "string" && (
                      <Link onClick={() => handelDownload(Posdata.attachment)}>
                        Download Attachment
                      </Link>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {isButton && (
          <div className="d-flex p-3 justify-content-end">
            <Button
              label="Next"
              size="small"
              icon="pi pi-arrow-right"
              severity="secondary"
              iconPos="right"
              onClick={PosNextStepperHandler}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default PosSelection;
