import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";

const CertificateForm = ({ cert, OnAdd, isEdit }) => {
    const [certName, setCertName] = useState("");
    const [compId, setCompId] = useState({});
    const [certId, setCertId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])
    const toast = useRef(null)
    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))
         
        setCertName(cert[0]?.certification ? cert[0].certification : '');
        setCompId(cert[0]?.compId ? companyOption.filter(item => item.compId === cert[0]?.compId)[0] : {})
        setCertId(cert[0]?.certificationID ? cert[0].certificationID : 0)
    }, [cert])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        let newErrors = {};
         
        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";
        if (certName.trim() === '') newErrors.certName = "Certificate Name is required";
        else if (certName.trim().length < 3 || certName.trim().length > 100)
            newErrors.certName = "Certificate Name should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(certName.trim()))
            newErrors.certName = "Only (@&._-) special char. are allowed in Certificate Name";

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
            Certification: certName,
            CertificationID: certId,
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
                                    <label className="form-label">Certificate Name*</label>
                                    <InputText
                                        name="certificate"
                                        value={certName}
                                        invalid={errors.certificate}
                                        placeholder="Certificate Name"
                                        onChange={(e) => {
                                            setCertName(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                certificate: "",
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
    )
}

export default CertificateForm;