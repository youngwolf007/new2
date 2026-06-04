import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";

const UserTypeForm = ({ userTypeDetail, OnAdd, isEdit }) => {
    const [userTypeName, setUserTypeName] = useState("");
    const [compId, setCompId] = useState({});
    const [userTypeId, setUserTypeId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);

    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data)) 
        setUserTypeName(userTypeDetail[0]?.userType ? userTypeDetail[0].userType : '');
        setCompId(userTypeDetail[0]?.compId ? companyOption.filter(item => item.compId === userTypeDetail[0]?.compId)[0] : {})
        setUserTypeId(userTypeDetail[0]?.userTypeID ? userTypeDetail[0].userTypeID : 0)
    }, [userTypeDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};

        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (userTypeName.trim() === '') newErrors.userTypeName = "User Type is required";
        else if (userTypeName.trim().length < 2 || userTypeName.trim().length > 100)
            newErrors.userTypeName = "User Type should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(userTypeName.trim()))
            newErrors.userTypeName = "Only (@&._-) special char. are allowed in User Type";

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
            UserType: userTypeName,
            UserTypeID: userTypeId,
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
                                    <label className="form-label">UserType*</label>
                                    <InputText
                                        name="userTypeName"
                                        value={userTypeName}
                                        invalid={errors.userTypeName}
                                        placeholder="Enter userTypeName"
                                        onChange={(e) => {
                                            setUserTypeName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                userTypeName: "",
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
export default UserTypeForm;