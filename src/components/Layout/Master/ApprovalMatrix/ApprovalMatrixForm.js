import { Suspense, useEffect, useRef, useState } from "react";
import { GetAllEmployees, GetCompany, GetDepartment } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
const objEmpTypeOption = [
    { name: "Partner", code: "2" },
    { name: "Regular", code: "1" },
];
const objAppTypeOption = [
    { name: "Approver", code: "1" },
    { name: "Consent", code: "2" },
    { name: "Notification", code: "3" },
];
const objAppLevelOption = [
    { name: '1', code: '1' },
    { name: '2', code: '2' },
    { name: '3', code: '3' },
    { name: '4', code: '4' },
    { name: '5', code: '5' }
]
const ApprovalMatrixForm = ({ matrixDetail, OnAdd, isEdit }) => {
    const [deptId, setDeptId] = useState("");
    const [empTypeId, setEmpTypeId] = useState("");
    const [appLevel, setAppLevel] = useState("");
    const [actionType, setActionType] = useState("");
    const [empId, setEmpId] = useState("");
    const [compId, setCompId] = useState({});
    const [matrixId, setMatrixId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])
    const [departOption, setDepartOption] = useState([])
    const [empOption, setEmpOption] = useState([])
    const toast = useRef(null);

    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data));
        GetDepartment().then(data => setDepartOption(data));
        GetAllEmployees().then(data => setEmpOption(data))
        // const updatedName = empOption.map(item => item.name + ' (' + item.knoxId + ')')
        setDeptId(matrixDetail[0]?.departmentId ? departOption.filter(item => item.departmentID === matrixDetail[0]?.departmentId)[0] : {});

        setEmpTypeId(matrixDetail[0]?.empTypeId ? objEmpTypeOption.filter(item => +item.code === matrixDetail[0]?.empTypeId)[0] : {})

        setActionType(matrixDetail[0]?.approvalType ? objAppTypeOption.filter(item => item.name === matrixDetail[0]?.approvalType)[0] : {})

        setAppLevel(matrixDetail[0]?.approvalLevel ? objAppLevelOption.filter(item => +item.code === matrixDetail[0]?.approvalLevel)[0] : {})

        setCompId(matrixDetail[0]?.compId ? companyOption.filter(item => item.compId === matrixDetail[0]?.compId)[0] : {})

        setEmpId(matrixDetail[0]?.empId ? empOption.filter(item => item.empID === matrixDetail[0]?.empId)[0] : {})



        setMatrixId(matrixDetail[0]?.matrixId ? matrixDetail[0].matrixId : 0)
    }, [matrixDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        let newErrors = {};

        if (Object.keys(compId).length === 0)
            newErrors.compId = "Company is required";
        if (Object.keys(deptId).length === 0)
            newErrors.deptId = "Department is required";
        if (Object.keys(empTypeId).length === 0)
            newErrors.empTypeId = "Employee Type is required";
        if (Object.keys(actionType).length === 0)
            newErrors.actionType = "Action Type is required";
        if (Object.keys(empId).length === 0)
            newErrors.empId = "Employee is required";
        if (Object.keys(appLevel).length === 0)
            newErrors.appLevel = "Approval Level is required";
        // if (location.trim() === '') newErrors.location = "Location is required";
        // else if (location.trim().length < 3 || location.trim().length > 100)
        //     newErrors.location = "Location should be grater than 3 and less than 100 characters";
        // else if (!allowedCharsRegex.test(location.trim()))
        //     newErrors.location = "Only (@&._-) special char. are allowed in Location";

        // if (country.trim() !== '' && (country.trim().length < 3 || country.trim().length > 100))
        //     newErrors.country = "Country should be grater than 3 and less than 100 characters";
        // else if (country.trim() !== '' && !allowedCharsRegex.test(country.trim()))
        //     newErrors.country = "Only (@&._-) special char. are allowed in Country";

        // if (city.trim() !== '' && (city.trim().length < 3 || city.trim().length > 100))
        //     newErrors.city = "City should be grater than 3 and less than 100 characters";
        // else if (city.trim() !== '' && !allowedCharsRegex.test(city.trim()))
        //     newErrors.city = "Only (@&._-) special char. are allowed in City";

        // if (state.trim() !== '' && (state.trim().length < 3 || state.trim().length > 100))
        //     newErrors.state = "State should be grater than 3 and less than 100 characters";
        // else if (state.trim() !== '' && !allowedCharsRegex.test(state.trim()))
        //     newErrors.state = "Only (@&._-) special char. are allowed in State";

        // if (area.trim() !== '' && (area.trim().length < 3 || area.trim().length > 100))
        //     newErrors.area = "Area should be grater than 3 and less than 100 characters";
        // else if (area.trim() !== '' && !allowedCharsRegex.test(area.trim()))
        //     newErrors.area = "Only (@&._-) special char. are allowed in Area";

        // if (pinCode.trim() !== '' && (pinCode.trim().length < 3 || pinCode.trim().length > 100))
        //     newErrors.pinCode = "PinCode should be grater than 3 and less than 100 characters";
        // else if (pinCode.trim() !== '' && !allowedCharsRegex.test(pinCode.trim()))
        //     newErrors.pinCode = "Only (@&._-) special char. are allowed in PinCode";
        // else if (pinCode.trim() !== '' && !allowedPinCodeRegex.test(pinCode.trim()))
        //     newErrors.pinCode = "Please enter correct PinCode";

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
            MatrixId: matrixId,
            compId: compId.compId,
            DepartmentId: deptId.departmentID,
            EmpTypeId: empTypeId.code,
            ApprovalLevel: appLevel.code,
            EmpId: empId.empID,
            ActionType: actionType.code
        };
        //console.log(obj);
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
                                    <label className="form-label">Select Company *</label>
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
                                        filter

                                        options={companyOption}
                                        optionLabel="companyName"
                                        placeholder="Select Company"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Select Department *</label>
                                    <Dropdown
                                        required
                                        name="deptId"
                                        value={deptId}
                                        invalid={errors.deptId}
                                        onChange={(e) => {
                                            setDeptId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                deptId: "",
                                            }))
                                        }}
                                        filter

                                        options={departOption}
                                        optionLabel="department"
                                        placeholder="Select Department"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Employee Type *</label>
                                    <Dropdown
                                        required
                                        name="empTypeId"
                                        value={empTypeId}
                                        invalid={errors.empTypeId}
                                        onChange={(e) => {
                                            setEmpTypeId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                empTypeId: "",
                                            }))
                                        }}
                                        filter
                                        options={objEmpTypeOption}
                                        optionLabel="name"
                                        placeholder="Select Employee type"
                                    />

                                </div>
                            </div>
                            <div className="row align-items-end g-2">
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Approval Type *</label>
                                    <Dropdown
                                        required
                                        name="actionType"
                                        value={actionType}
                                        invalid={errors.actionType}
                                        onChange={(e) => {
                                            setActionType(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                actionType: "",
                                            }))
                                        }}
                                        filter

                                        options={objAppTypeOption}
                                        optionLabel="name"
                                        placeholder="Select Approval Type"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Employee *</label>

                                    <Dropdown
                                        required
                                        name="empId"
                                        value={empId}
                                        invalid={errors.empId}
                                        onChange={(e) => {
                                            setEmpId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                empId: "",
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
                                    <label className="form-label">Approval Level *</label>
                                    <Dropdown
                                        required
                                        name="appLevel"
                                        value={appLevel}
                                        invalid={errors.appLevel}
                                        onChange={(e) => {
                                            setAppLevel(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                appLevel: "",
                                            }))
                                        }}
                                        filter

                                        options={objAppLevelOption}
                                        optionLabel="name"
                                        placeholder="Select Approval Level"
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
export default ApprovalMatrixForm;