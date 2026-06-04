import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";

const WorkEnvironmentForm = ({ workDetail, OnAdd, isEdit }) => {
    const [workName, setWorkName] = useState("");
    const [compId, setCompId] = useState({});
    const [workId, setWorkId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);
    
    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
        
        setWorkName(workDetail[0]?.workEnvironment ? workDetail[0].workEnvironment : '');
        setCompId(workDetail[0]?.compId ? companyOption.filter(item => item.compId === workDetail[0]?.compId)[0] : {})
        setWorkId(workDetail[0]?.workEnvironmentID ? workDetail[0].workEnvironmentID : 0)
    }, [workDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
        
        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (workName.trim() === '') newErrors.workName = "WorkEnvironment Name is required";
        else if (workName.trim().length < 2 || workName.trim().length > 100)
            newErrors.workName = "WorkEnvironment Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(workName.trim()))
            newErrors.workName = "Only (@&._-) special char. are allowed in WorkEnvironment Name";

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
            WorkEnvironment: workName,
            WorkEnvironmentID: workId,
            compId: compId.compId

        };
        OnAdd(obj);

    }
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
                                    <label className="form-label">WorkEnvironment Name*</label>
                                    <InputText
                                        name="work"
                                        value={workName}
                                        invalid={errors.workName}
                                        placeholder="Enter WorkEnvironment Name"
                                        onChange={(e) => {
                                            setWorkName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                workName: "",
                                            }))
                                        }}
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
export default WorkEnvironmentForm;