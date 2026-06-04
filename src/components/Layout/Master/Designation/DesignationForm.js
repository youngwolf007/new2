import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";

const DesignationForm = ({ desg, OnAdd, isEdit }) => {
    const [desgName, setdesgName] = useState("");
    const [compId, setCompId] = useState({});
    const [desgId, setdesgId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);
     
    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
        
        setdesgName(desg[0]?.designation ? desg[0].designation : '');
        setCompId(desg[0]?.compId ? companyOption.filter(item => item.compId === desg[0]?.compId)[0] : {})
        setdesgId(desg[0]?.designationID ? desg[0].designationID : 0)
    }, [desg])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
        
        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (desgName.trim() === '') newErrors.desgName = "Designation Name is required";
        else if (desgName.trim().length < 3 || desgName.trim().length > 100)
            newErrors.desgName = "Designation Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(desgName.trim()))
            newErrors.desgName = "Only (@&._-) special char. are allowed in Designation Name";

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
            Designation: desgName,
            DesignationID: desgId,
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
                                    <label className="form-label">Designation Name*</label>
                                    <InputText
                                        name="designation"
                                        value={desgName}
                                        invalid={errors.designation}
                                        placeholder="Designation Name"
                                        onChange={(e) => {
                                            setdesgName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                designation: "",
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

export default DesignationForm;