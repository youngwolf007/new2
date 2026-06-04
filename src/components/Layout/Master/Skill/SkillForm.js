import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
const skillTypeOpt = [
    { name: "Primary", code: "1" },
    { name: "Secondary", code: "2" },
];
const SkillForm = ({ skillDetail, OnAdd, isEdit }) => {
    const [skillName, setSkillName] = useState("");
    const [compId, setCompId] = useState({});
    const [skillId, setSkillId] = useState(0);
    const [skillTypeId, setSkillTypeId] = useState({});
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);
    
    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
        
        setSkillName(skillDetail[0]?.skill ? skillDetail[0].skill : '');
        setSkillTypeId(skillDetail[0]?.skillTypeId === '1' ? { name: "Primary", code: "1" } : skillDetail[0]?.skillTypeId === '2' ? { name: "Secondary", code: "2" } : {})
        setCompId(skillDetail[0]?.compId ? companyOption.filter(item => item.compId === skillDetail[0]?.compId)[0] : {})
        setSkillId(skillDetail[0]?.skillID ? skillDetail[0].skillID : 0)
    }, [skillDetail])

    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
        
        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (skillName.trim() === '') newErrors.skillName = "Skill Name is required";
        else if (skillName.trim().length < 2 || skillName.trim().length > 100)
            newErrors.skillName = "Skill Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(skillName.trim()))
            newErrors.skillName = "Only (@&._-) special char. are allowed in Skill Name";
        if (skillTypeId == 0)
            newErrors.compId = "SkillType is required";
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
            Skill: skillName,
            SkillID: skillId,
            compId: compId.compId,
            SkillType: skillTypeId.code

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
                                    <label className="form-label">Skill Type*</label>
                                    <Dropdown
                                        required
                                        name="skillTypeId"
                                        value={skillTypeId}
                                        invalid={errors.skillType}
                                        onChange={(e) => {
                                            setSkillTypeId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                skillType: "",
                                            }))
                                        }}
                                        options={skillTypeOpt}
                                        optionLabel="name"
                                        placeholder="Select SkillType"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Skill*</label>
                                    <InputText
                                        name="skill"
                                        value={skillName}
                                        invalid={errors.skillName}
                                        placeholder="Enter Skill"
                                        onChange={(e) => {
                                            setSkillName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                skillName: "",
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
export default SkillForm;