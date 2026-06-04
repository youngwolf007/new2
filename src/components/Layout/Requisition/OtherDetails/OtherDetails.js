import React, { useEffect, useState, useRef } from "react";
import { AutoComplete } from "primereact/autocomplete";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { useDispatch, useSelector } from "react-redux";
import { setOtherDetail } from "../../../../features/Requisition/requisitionSlice";
import { GetDropdown } from "../../../../services/common/commonService";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import DOMPurify from "dompurify";
import Loader from "../../../Loader";
import { GenerateResponsibilitiesAI } from "../../../../services/genAI/genAIServices";

const initState = {
  requirements: "",
  responsibilities: "",
  attachement: "",
  isPOReceived: true,
  isRFA: true,
  certification: "",
  qualification: "",
};

const OtherDetails = ({
  refPos,
  isEdit,
  onAdd,
  isButton = true,
  allowedCharsRegex,
}) => {
  const toast = useRef(null);
  const dispatch = useDispatch();

  const [respoText, setRespoText] = useState("");
  const [otherText, setOtherText] = useState("");
  const Posdata = useSelector((state) => state.requisition);
  const [errorObj, setErrorObj] = useState(initState);
  const [showLoader, setShowLoader] = useState(false);
  const [AILoader, setAILoader] = useState(false);
  //const [loader, setLoader] = useState(false);

  useEffect(() => {
    setRespoText(Posdata.jobRequirements[0].jd.responsibilities);
    setOtherText(Posdata.jobRequirements[0].jd.requirements);
    setOtherData({
      requirements: Posdata.jobRequirements[0].jd.requirements,
      responsibilities: Posdata.jobRequirements[0].jd.responsibilities,
      attachement: Posdata.jobRequirements[0].jd.attachement,
      certification: Posdata.jobRequirements[0].jd.certification || "",
      qualification: Posdata.jobRequirements[0].jd.qualification || "",
    });
  }, [Posdata]);
  const [otherData, setOtherData] = useState(initState);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setOtherData((prev) => ({
      ...prev,
      [name]: value,
    }));
    dispatch(setOtherDetail({ ...otherData, [name]: value }));
  };

  const handleRespoChange = (value) => {
    const scriptRegex = /&lt;script.*?&gt.*?&lt;\/script&gt/gi;

    if (scriptRegex.test(value)) {
      toast.current.show({
        severity: "Warning",
        summary: "Confirmed",
        detail:
          "Potentially harmful content detected! It will be highlighted and removed.!",
        life: 3000,
      });
    }
    // Sanitize user input before saving
    //const sanitizedValue = DOMPurify.sanitize(value, { ALLOWED_TAGS: ["b", "i", "u", "p", "a"] });
    const sanitizedValue = DOMPurify.sanitize(value);
    setRespoText(sanitizedValue);
  };
  const handleOtherChange = (value) => {
    // Check if input contains  tags
    const scriptRegex = /&lt;script.*?&gt/gi;

    if (scriptRegex.test(value) || /<script.*?>.*?<\/script>/gi.test(value)) {
      toast.current.show({
        severity: "Warning",
        summary: "Confirmed",
        detail: "Potentially harmful content detected! It will be removed.!",
        life: 3000,
      });
    }
    // Sanitize user input before saving
    const sanitizedValue = DOMPurify.sanitize(value);
    setOtherText(sanitizedValue);
  };

  const handelRespoOnBluer = () => {
    if (
      /<script.*?>.*?<\/script>/gi.test(respoText) ||
      /&lt;script.*?&gt/gi.test(respoText)
    ) {
      toast.current.show({
        severity: "Warning",
        summary: "Confirmed",
        detail: "Potentially harmful content detected in Responsibilites!",
        life: 3000,
      });
      return;
    }
    dispatch(setOtherDetail({ ...otherData, responsibilities: respoText }));
  };
  const handelOtherOnBluer = () => {
    if (
      /<script.*?>.*?<\/script>/gi.test(otherText) ||
      /&lt;script.*?&gt/gi.test(otherText)
    ) {
      toast.current.show({
        severity: "Warning",
        summary: "Confirmed",
        detail: "Potentially harmful content detected!",
        life: 3000,
      });
      return;
    }
    dispatch(setOtherDetail({ ...otherData, requirements: otherText }));
  };
  const OtherAddHandler = () => {
    if (otherData?.qualification?.length === 0) {
      setErrorObj((prev) => ({
        ...prev,
        qualification: "error",
      }));

      initState.qualification = "Qualification is mandatory";
    } else if (otherData?.qualification?.filter(item => !allowedCharsRegex.test(item)).length > 0) {
      setErrorObj((prev) => ({
        ...prev,
        qualification: "error",
      }));

      initState.qualification = "Only (@#&._-()) special char. are allowed in qualification"
    } else initState.qualification = "";
    
    if (otherData.certification !== null && otherData.certification!=="")
    {
       if (otherData?.certification?.filter(item => !allowedCharsRegex.test(item)).length > 0) {
      setErrorObj((prev) => ({
        ...prev,
        certification: "error",
      }));
      initState.certification = "Only (@#&._-()) special char. are allowed in certification"
      }
      else
         initState.certification = "";

    }
  else
    {
       initState.certification = "";
    }
    

    const plainText = respoText.replace(/<(.|\n)*?>/g, "").trim();
    if (!plainText) {
      initState.responsibilities = "Responsibility is mandatory";
    } else if (
      /<script.*?>.*?<\/script>/gi.test(respoText) ||
      /&lt;script.*?&gt/gi.test(respoText)
    ) {
      initState.responsibilities =
        "Potentially harmful content detected in Responsibilities";
    } else initState.responsibilities = "";

    if (
      /<script.*?>.*?<\/script>/gi.test(otherText) ||
      /&lt;script.*?&gt/gi.test(otherText)
    ) {
      initState.requirements =
        "Potentially harmful content detected in Requirements";
    } else initState.requirements = "";

    if (
      initState.qualification !== "" ||
      initState.certification !== "" ||
      initState.responsibilities !== "" ||
      initState.requirements !== ""

    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              {initState.qualification && <li>{initState.qualification}</li>}
              {initState.certification && <li>{initState.certification}</li>}
              {initState.responsibilities && (
                <li>{initState.responsibilities}</li>
              )}
              {initState.requirements && <li>{initState.requirements}</li>}
            </ul>
          </div>
        ),
        life: 3000,
      });
      return;
    }
    onAdd(Posdata, otherData);
  };
  const [qualification, setQualification] = useState([]);
  const [certification, setCertification] = useState([]);
  const searchQualification = (event) => {
    setShowLoader(true);
    GetDropdown(["Qualification"]).then((data) => {
      setQualification(
        [...data[0]]
          .filter((item) =>
            item.title.toLowerCase().includes(event.query.toLowerCase())
          )
          .sort((a, b) => {
            return a["title"] > b["title"] ? 1 : -1;
          })
          .map((item, index) => item.title)
      );
    });
    setShowLoader(false);
  };

  const search = (event) => {
    setShowLoader(true);
    GetDropdown(["Certification"]).then((data) => {
      setCertification(
        [...data[0]]
          .filter((item) =>
            item.title.toLowerCase().includes(event.query.toLowerCase())
          )
          .sort((a, b) => {
            return a["title"] > b["title"] ? 1 : -1;
          })
          .map((item, index) => item.title)
      );
    });
    setShowLoader(false);
  };
  const modules = {
    toolbar: [
      [{ header: [1, 2, false] }],
      ["bold", "italic", "underline"],
      [{ list: "ordered" }, { list: "bullet" }],
    ],
  };

  const formats = ["header", "bold", "italic", "underline", "list", "bullet"];

  const generateResponsibilities = async () => {
    setAILoader(true);
    const parameter = {
      jobTitle: Posdata?.jobRequirements[0]?.jobTitle,
      designation: Posdata?.jobRequirements[0]?.designation?.title,
      primarySkills: Array.isArray(Posdata?.jobRequirements[0]?.primarySkill)
        ? Posdata?.jobRequirements[0]?.primarySkill.join(", ")
        : "",
      secondarySkills: Array.isArray(
        Posdata?.jobRequirements[0]?.secondarySkill
      )
        ? Posdata?.jobRequirements[0]?.secondarySkill.join(", ")
        : "",
      qualifications: Array.isArray(
        Posdata?.jobRequirements[0]?.jd?.qualification
      )
        ? Posdata?.jobRequirements[0]?.jd?.qualification.join(", ")
        : "",
      experience:
        Posdata?.jobRequirements[0]?.minExp +
        "-" +
        Posdata?.jobRequirements[0]?.maxExp +
        " " +
        Posdata?.jobRequirements[0]?.expUnit?.name,
      projectDuration:
        Posdata?.jobRequirements[0]?.minDuration +
        "-" +
        Posdata?.jobRequirements[0]?.maxDuration +
        " " +
        Posdata?.jobRequirements[0]?.expUnit?.durationUnit?.name,
    };

    // validation
    let isValid = true;

    Object.entries(parameter).forEach(([key, value]) => {
      if (value === "" || value === undefined || value === null) {
        toast.current.show({
          severity: "error",
          summary: `${key} field required.`,
          life: 3000,
        });

        isValid = false;
      }
    });

    if (isValid) {
      //API Call

      const res = await GenerateResponsibilitiesAI(parameter);

      if (res !== null) {

        const newText = removeSpecialAfterNewline(res);
        const name = "responsibilities";
        const lines = newText.slice(2, -1).split("\n");
        let htmlContent = "<ul>";
        lines.forEach((line) => {
          if (line.trim() !== "") {

            htmlContent += `<li>${line.trim()}.</li>`;
          }
        });
        htmlContent += "</ul>";
        const value = htmlContent;
        setOtherData((prev) => ({
          ...prev,
          [name]: value,
        }));
        dispatch(setOtherDetail({ ...otherData, [name]: value }));
      }
    }
    setAILoader(false);
  };
  const scriptRegex = /&lt;script.*?&gt/gi;
  const handleQualificationKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab")  && e.target.value.trim()) {
      e.preventDefault();
      if ((e.key === "Enter" || e.key === "Tab")  && e.target.value.trim()) {
        const value = e.target.value.trim();
        if (scriptRegex.test(value) || /<script.*?>.*?<\/script>/gi.test(value)) {
          toast.current.show({
            severity: "Warning",
            summary: "Confirmed",
            detail: "Potentially harmful content detected in Qualification!",
            life: 3000,
          });
        }
        else {
          addQualification(e.target.value.trim());
          e.target.value = "";
        }
      }
    }
  };
  const addQualification = (qualification) => {
    if (qualification && !otherData.qualification.includes(qualification)) {
      dispatch(
        setOtherDetail({
          ...otherData,
          qualification: [...otherData.qualification, qualification],
        })
      );
    }
  };
  const handleCertificationKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab")  && e.target.value.trim()) {
      e.preventDefault();
      const value = e.target.value.trim();
      if (scriptRegex.test(value) || /<script.*?>.*?<\/script>/gi.test(value)) {
        toast.current.show({
          severity: "Warning",
          summary: "Confirmed",
          detail: "Potentially harmful content detected in Certification!",
          life: 3000,
        });
      }
      else {
        addCertification(e.target.value.trim());
        e.target.value = "";
      }

    }
  };
  const addCertification = (certification) => {
    if (certification && !otherData.certification.includes(certification)) {
      dispatch(
        setOtherDetail({
          ...otherData,
          certification: [...otherData.certification, certification],
        })
      );
    }
  };
  const removeSpecialAfterNewline = (text) => {

    return text.replaceAll(/.\\n[^\s]?/g, '\n');
  };

  return (
    <>
      <Toast ref={toast} position="top-right" />
      {showLoader && <Loader />}
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-top gx-2 gy-3">
                <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                  <label className="form-label">Qualification *</label>
                  <AutoComplete
                    name="qualification"
                    value={otherData.qualification}
                    multiple
                    maxLength={2000}
                    invalid={errorObj.qualification}
                    suggestions={qualification}
                    completeMethod={searchQualification}
                    onChange={handleInputChange}
                    disabled={isEdit}
                    onSelect={(e) => addQualification(e.value)}
                    onKeyDown={handleQualificationKeyDown}
                  />
                </div>
                <div className="col-md-6 d-flex flex-column minHeightAutoComplete ">
                  <label className="form-label">Certification</label>
                  <AutoComplete
                    name="certification"
                    value={otherData.certification}
                    multiple
                    maxLength={2000}
                    invalid={errorObj.certification}
                    suggestions={certification}
                    completeMethod={search}
                    onChange={handleInputChange}
                    disabled={isEdit}
                    onSelect={(e) => addCertification(e.value)}
                    onKeyDown={handleCertificationKeyDown}
                  />
                </div>
                <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label">Roles & Responsibilities*</label>
                    <i
                      className={
                        AILoader ? "pi pi-cog pi-spin" : "pi pi-microchip-ai"
                      }
                      style={{
                        color: "var(--primary-color)",
                        fontSize: "1.5rem",
                        cursor: "pointer",
                      }}
                      tooltip={
                        AILoader ? "Generating via AI" : "Generate via AI"
                      }
                      tooltipOptions={{ position: "top" }}
                      rounded
                      disabled={AILoader}
                      onClick={generateResponsibilities}
                    />
                  </div>
                  <div>
                    <ReactQuill
                      value={respoText}
                      theme="snow"
                      onChange={handleRespoChange}
                      onKeyUp={handelRespoOnBluer}
                      formats={formats}
                      disabled={isEdit}
                      maxLength={2000}
                      invalid={errorObj.responsibilities}
                      modules={modules}
                      style={{ height: "200px" }}
                    />
                  </div>
                </div>

                <div className="col-md-6 d-flex flex-column minHeightAutoComplete">
                  <label className="form-label">Other Requirements</label>
                  <div className="mt-2">
                    <ReactQuill
                      value={otherText}
                      name="requirements"
                      onKeyUp={handelOtherOnBluer}
                      theme="snow"
                      onChange={handleOtherChange}
                      formats={formats}
                      disabled={isEdit}
                      maxLength={2000}
                      modules={modules}
                      style={{ height: "200px" }}
                    />
                  </div>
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
              disabled={showLoader}
              label="Add"
              size="small"
              severity="secondary"
              onClick={OtherAddHandler}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default OtherDetails;
