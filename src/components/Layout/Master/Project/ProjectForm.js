import { useEffect, useRef, useState } from "react";
import { GetAllEmployees, GetCompany } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";
import { Calendar } from "primereact/calendar";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import DOMPurify from "dompurify";
const ProjectForm = ({ projectDetail, OnAdd, isEdit }) => {
    const [projectName, setProjectName] = useState("");
    const [projectDesc, setProjectDesc] = useState("");
    const [bizEmpId, setBizEmpId] = useState("");
    const [irpCode, setIRPCode] = useState("");
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [isDMZ, setIsDMZ] = useState(false);
    const [compId, setCompId] = useState({});
    const [projectId, setProjectId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])
    const [empOption, setEmpOption] = useState([])
    const toast = useRef(null);
    const modules = {
        toolbar: [
            [{ header: [1, 2, false] }],
            ["bold", "italic", "underline"],
            [{ list: "ordered" }, { list: "bullet" }],
        ],
    };
    const formats = ["header", "bold", "italic", "underline", "list", "bullet"];
    useEffect(() => {
     
        GetCompany().then(data => setCompanyOption(data))
        GetAllEmployees().then(data => setEmpOption(data))
        setProjectName(projectDetail[0]?.projectName ? projectDetail[0].projectName : '');
        setCompId(projectDetail[0]?.compId ? companyOption.filter(item => item.compId === projectDetail[0]?.compId)[0] : {})
        setProjectId(projectDetail[0]?.projectID ? projectDetail[0].projectID : 0)
        setBizEmpId(projectDetail[0]?.bizPICEmpId ? empOption.filter(item => item.empID === projectDetail[0]?.bizPICEmpId)[0] : {})
        setStartDate(projectDetail[0]?.startDate ? new Date(projectDetail[0].startDate) : null)
        setEndDate(projectDetail[0]?.endDate ? new Date(projectDetail[0].endDate) : null)
        setIsDMZ(projectDetail[0]?.isDMZ ? projectDetail[0].isDMZ : false)
        setIRPCode(projectDetail[0]?.irpCode ? projectDetail[0].irpCode : '')
        setProjectDesc(projectDetail[0]?.description ? projectDetail[0].description : '')
    }, [projectDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};

        if (Object.keys(compId).length === 0)
            newErrors.compId = "Company is required";
        if (projectName.trim() === '') newErrors.projectName = "Project Name is required";
        else if (projectName.trim().length < 2 || projectName.trim().length > 100)
            newErrors.projectName = "Project Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(projectName.trim()))
            newErrors.projectName = "Only (@&._-) special char. are allowed in Project Name";



        if (Object.keys(bizEmpId).length === 0)
            newErrors.bizEmpId = "Biz Emp. is required";

        if (irpCode.trim() !== '' && (irpCode.trim().length < 2 || irpCode.trim().length > 100))
            newErrors.irpCode = "IRP Code should be grater than 3 and less than 100 characters";
        else if (irpCode.trim() !== '' && !allowedCharsRegex.test(irpCode.trim()))
            newErrors.irpCode = "Only (@&._-) special char. are allowed in IRP Code";
     
        if (startDate === null || startDate === '')
            newErrors.startDate = "Start Date is required";
        if (new Date(startDate) > new Date(endDate))
            newErrors.endDate = "End Date should be grater then from Start Date";
        const scriptRegex = /&lt;script.*?&gt.*?&lt;\/script&gt/gi;
      
        if (scriptRegex.test(projectDesc) || /<script.*?>.*?<\/script>/gi.test(projectDesc))
            newErrors.endDate = "Potentially harmful content detected! Please removed it.!";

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

            return;
        }
        newErrors = {};
        const obj = {
            ProjectName: projectName,
            ProjectID: projectId,
            compId: compId.compId,
            Description: projectDesc,
            BizPICEmpId: bizEmpId.empID,
            IRPCode: irpCode,
            StartDate: startDate,
            EndDate: endDate,
            IsDMZ: isDMZ

        };
        OnAdd(obj);

    }

    const handelOtherOnBluer = () => {
        if (
            /<script.*?>.*?<\/script>/gi.test(projectDesc) ||
            /&lt;script.*?&gt.*?&lt;\/script&gt/gi.test(projectDesc)
        ) {
            toast.current.show({
                severity: "info",
                summary: "Confirmed",
                detail: "Potentially harmful content detected!",
                life: 3000,
            });
            return;
        }
        setProjectDesc(projectDesc)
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
                                    <label className="form-label">Select Company*</label>
                                    <Dropdown
                                        required
                                        name="compId"
                                        value={compId}
                                        invalid={errors.compId}
                                        onChange={(e) => {
                                            setCompId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                compId: "",
                                            }))
                                        }}
                                        options={companyOption}
                                        optionLabel="companyName"
                                        placeholder="Select Company"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Project Name*</label>
                                    <InputText
                                        name="projectName"
                                        value={projectName}
                                        invalid={errors.projectName}
                                        placeholder="Enter Project Name"
                                        onChange={(e) => {
                                            setProjectName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                projectName: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Biz PIC*</label>
                                    <Dropdown
                                        required
                                        name="bizEmpId"
                                        value={bizEmpId}
                                        invalid={errors.bizEmpId}
                                        onChange={(e) => {
                                            setBizEmpId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                bizEmpId: "",
                                            }))
                                        }}
                                        filter
                                        itemTemplate={(option) =>
                                            option ? `${option.name} (${option.knoxId})` : ''
                                        }
                                        valueTemplate={(option) =>
                                            option ? `${option.name} (${option.knoxId})` : 'Select Employee'
                                        }
                                        options={empOption}
                                        optionLabel="name"
                                        placeholder="Select Employee"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">IRP Code</label>
                                    <InputText
                                        name="irpCode"
                                        value={irpCode}
                                        invalid={errors.irpCode}
                                        placeholder="Enter IRP Code"
                                        onChange={(e) => {
                                            setIRPCode(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                irpCode: "",
                                            }))
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="row align-items-end g-2">
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Start Date*</label>
                                    <Calendar
                                        id="startDate"
                                        value={startDate}
                                        dateFormat="mm/dd/yy"
                                        placeholder="Start Date"
                                        invalid={errors.startDate}
                                        showIcon
                                        onChange={(e) => {
                                            setStartDate(e.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                startDate: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">End Date</label>
                                    <Calendar
                                        id="endDate"
                                        value={endDate}
                                        dateFormat="mm/dd/yy"
                                        placeholder="End Date"
                                        showIcon
                                        onChange={(e) => {
                                            setEndDate(e.value)
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">IsDMZ</label>
                                    <Checkbox inputId="isDMZ"
                                        value={isDMZ}
                                        checked={isDMZ}
                                        onChange={e => setIsDMZ(e.checked)}
                                    />
                                </div>
                            </div>
                            <div className="row align-items-end g-2">
                                <div className="col-md-9 d-flex flex-column">
                                    <label className="form-label">Project Description</label>
                                    <ReactQuill
                                        value={projectDesc}
                                        name="projectDesc"
                                        onKeyUp={handelOtherOnBluer}
                                        theme="snow"
                                        onChange={(e) => {
                                            setProjectDesc(e);
                                            setErrors((prev) => ({
                                                ...prev,
                                                projectDesc: "",
                                            }))
                                        }}
                                        formats={formats}
                                        maxLength={2000}
                                        modules={modules}
                                        style={{ height: "200px" }}
                                    />

                                </div>
                                <div className="col-md-3 text-end">
                                    <button
                                        type="button"
                                        className="btn btn-dark rounded-1"
                                        onClick={(e) => handelSubmit(e)}
                                    >
                                        {isEdit ? 'Update' : 'Submit'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
export default ProjectForm;