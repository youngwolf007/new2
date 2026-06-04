import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";

const CompanyForm = ({ comp, OnAdd }) => {
    const [compName, setCompName] = useState("");
    const [compId, setCompId] = useState(0);
    const [address, setAddress] = useState("");
    const [errors, setErrors] = useState({});
    const toast = useRef(null);
    
    useEffect(() => {
        setCompName(comp[0]?.companyName ? comp[0].companyName : '');
        setAddress(comp[0]?.address ? comp[0].address : '');
        setCompId(comp[0]?.compId ? comp[0].compId : 0)
    }, [comp])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
        
        if (compName.trim() === '') newErrors.compName = "Company Name is required";
        else if (compName.trim().length < 3 || compName.trim().length > 100)
            newErrors.compName = "Company Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(compName.trim()))
            newErrors.compName = "Only (@&._-) special char. are allowed in Company Name";
        if (address.trim() !== '' && (address.trim().length < 3 || address.trim().length > 100))
            newErrors.address = "Address should be grater than 3 and less than 100 characters";
        else if (address.trim() !== '' && !allowedCharsRegex.test(address.trim()))
            newErrors.address = "Only (@&._-) special char. are allowed in Address";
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
            companyName: compName,
            address,
            compId: compId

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
                                    <label className="form-label">Company Name*</label>
                                    <InputText
                                        name="compName"
                                        value={compName}
                                        invalid={errors.compName}
                                        placeholder="Company Name"
                                        onChange={(e) => {
                                            setCompName(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                compName: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Company Address</label>
                                    <InputText
                                        name="address"
                                        value={address}
                                        invalid={errors.address}
                                        placeholder="Company Address"
                                        onChange={(e) => {
                                            setAddress(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                address: "",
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
                                        {compId > 0 ? 'Update' : 'Submit'}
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

export default CompanyForm;