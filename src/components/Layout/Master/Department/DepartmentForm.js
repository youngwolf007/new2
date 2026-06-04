import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";

const DepartmentForm = ({ dept, OnAdd, isEdit }) => {
    const [deptName, setDeptName] = useState("");
    const [compId, setCompId] = useState({});
    const [deptId, setDeptId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);
    
    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
         
        setDeptName(dept[0]?.department ? dept[0].department : '');
        setCompId(dept[0]?.compId ? companyOption.filter(item => item.compId === dept[0]?.compId)[0] : {})
        setDeptId(dept[0]?.departmentID ? dept[0].departmentID : 0)
    }, [dept])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
         
        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (deptName.trim() === '') newErrors.deptName = "Department Name is required";
        else if (deptName.trim().length < 3 || deptName.trim().length > 100)
            newErrors.deptName = "Department Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(deptName.trim()))
            newErrors.deptName = "Only (@&._-) special char. are allowed in Department Name";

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
            Department: deptName,
            DepartmentID: deptId,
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
                                    <label className="form-label">Department Name*</label>
                                    <InputText
                                        name="department"
                                        value={deptName}
                                        invalid={errors.department}
                                        placeholder="Department Name"
                                        onChange={(e) => {
                                            setDeptName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                department: "",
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

export default DepartmentForm;