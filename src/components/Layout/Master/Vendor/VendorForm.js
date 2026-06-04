import { useEffect, useRef, useState } from "react";
import { GetCompany, GetVendorProcessDropDownList } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";

const VendorForm = ({ vendorDetail, OnAdd, isEdit }) => {
    const [vendorName, setVendorName] = useState("");
    const [email, setEmail] = useState("");
    const [compId, setCompId] = useState({});
    const [vendorTypeId, setVendorTypeId] = useState({});
    const [vendorId, setVendorId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])
    const [vendorProcessOption, setVendorProcessOption] = useState([])
    const toast = useRef(null);

    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
        GetVendorProcessDropDownList().then((res) => {
            if (res?.isSuccess) {
                setVendorProcessOption(res?.result);
            }
        });
        setVendorName(vendorDetail[0]?.vendorName ? vendorDetail[0].vendorName : '');
        setEmail(vendorDetail[0]?.email ? vendorDetail[0].email : '');
        setCompId(vendorDetail[0]?.compId ? companyOption.filter(item => item.compId === vendorDetail[0]?.compId)[0] : {})
        setVendorTypeId(vendorDetail[0]?.vendorTypeId ? vendorProcessOption.filter(item => item.id == vendorDetail[0]?.vendorTypeId)[0] : {})
        setVendorId(vendorDetail[0]?.vendorID ? vendorDetail[0].vendorID : 0)
    }, [vendorDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        const emalRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
        let newErrors = {};

        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (vendorTypeId.id == undefined || vendorTypeId.id == '')
            newErrors.vendorTypeId = "Process is required";
        if (vendorName.trim() === '') newErrors.vendorName = "Vendor Name is required";
        else if (vendorName.trim().length < 2 || vendorName.trim().length > 100)
            newErrors.vendorName = "Vendor Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(vendorName.trim()))
            newErrors.vendorName = "Only (@&._-) special char. are allowed in Vendor Name";
        if (email.trim() === '') newErrors.email = "Vendor Email is required";

        else if (!emalRegex.test(email.trim()))
            newErrors.email = "Please enter valid email";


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
            VendorName: vendorName,
            VendorID: vendorId,
            compId: compId.compId,
            VendorTypeId: vendorTypeId.id,
            Email: email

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
                                <div className="col d-flex flex-column">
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
                                <div className="col d-flex flex-column">
                                    <label className="form-label">Select Type*</label>
                                    <Dropdown
                                        name="vendorProcess"
                                        value={vendorTypeId}
                                        invalid={errors.vendorTypeId}
                                        onChange={(e) => {
                                            setVendorTypeId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                vendorTypeId: "",
                                            }))
                                        }}
                                        options={vendorProcessOption}
                                        optionLabel="title"
                                        placeholder="Select Type"
                                        className="form-dropdown" />

                                </div>
                                <div className="col d-flex flex-column">
                                    <label className="form-label">Vendor Name*</label>
                                    <InputText
                                        name="vendorName"
                                        value={vendorName}
                                        invalid={errors.vendorName}
                                        placeholder="Enter vendor Name"
                                        onChange={(e) => {
                                            setVendorName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                vendorName: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col d-flex flex-column">
                                    <label className="form-label">Vendor Email*</label>
                                    <InputText
                                        name="email"
                                        value={email}
                                        invalid={errors.email}
                                        placeholder="Enter vendor Email"
                                        onChange={(e) => {
                                            setEmail(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                email: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-auto text-end">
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
export default VendorForm;