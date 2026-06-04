import { useEffect, useRef, useState } from "react";
import { GetCompany } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";

const LocationForm = ({ locDetail, OnAdd, isEdit }) => {
    const [location, setLocation] = useState("");
    const [country, setCountry] = useState("");
    const [state, setState] = useState("");
    const [city, setCity] = useState("");
    const [area, setArea] = useState("");
    const [pinCode, setPinCode] = useState("");
    const [compId, setCompId] = useState({});
    const [locId, setLocId] = useState(0);
    const [errors, setErrors] = useState({});
    const [companyOption, setCompanyOption] = useState([])

    const toast = useRef(null);

    useEffect(() => {
        GetCompany().then(data => setCompanyOption(data))

        setLocation(locDetail[0]?.location ? locDetail[0].location : '');
        setCountry(locDetail[0]?.country ? locDetail[0].country : '');
        setState(locDetail[0]?.state ? locDetail[0].state : '');
        setCity(locDetail[0]?.city ? locDetail[0].city : '');
        setArea(locDetail[0]?.area ? locDetail[0].area : '');
        setPinCode(locDetail[0]?.pinCode ? locDetail[0].pinCode : '');
        setCompId(locDetail[0]?.compId ? companyOption.filter(item => item.compId === locDetail[0]?.compId)[0] : {})
        setLocId(locDetail[0]?.locationID ? locDetail[0].locationID : 0)
    }, [locDetail])
    const handelSubmit = async (e) => {
        e.preventDefault();
        const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
        const allowedPinCodeRegex = /^[1-9][0-9]{5}$/;
        let newErrors = {};

        if (Object.keys(compId).length == 0)
            newErrors.compId = "Company is required";

        if (location.trim() === '') newErrors.location = "Location is required";
        else if (location.trim().length < 3 || location.trim().length > 100)
            newErrors.location = "Location should be grater than 3 and less than 100 characters";
        else if (!allowedCharsRegex.test(location.trim()))
            newErrors.location = "Only (@&._-) special char. are allowed in Location";

        if (country.trim() !== '' && (country.trim().length < 3 || country.trim().length > 100))
            newErrors.country = "Country should be grater than 3 and less than 100 characters";
        else if (country.trim() !== '' && !allowedCharsRegex.test(country.trim()))
            newErrors.country = "Only (@&._-) special char. are allowed in Country";

        if (city.trim() !== '' && (city.trim().length < 3 || city.trim().length > 100))
            newErrors.city = "City should be grater than 3 and less than 100 characters";
        else if (city.trim() !== '' && !allowedCharsRegex.test(city.trim()))
            newErrors.city = "Only (@&._-) special char. are allowed in City";

        if (state.trim() !== '' && (state.trim().length < 3 || state.trim().length > 100))
            newErrors.state = "State should be grater than 3 and less than 100 characters";
        else if (state.trim() !== '' && !allowedCharsRegex.test(state.trim()))
            newErrors.state = "Only (@&._-) special char. are allowed in State";

        if (area.trim() !== '' && (area.trim().length < 3 || area.trim().length > 100))
            newErrors.area = "Area should be grater than 3 and less than 100 characters";
        else if (area.trim() !== '' && !allowedCharsRegex.test(area.trim()))
            newErrors.area = "Only (@&._-) special char. are allowed in Area";

        if (pinCode.trim() !== '' && (pinCode.trim().length < 3 || pinCode.trim().length > 100))
            newErrors.pinCode = "PinCode should be grater than 3 and less than 100 characters";
        else if (pinCode.trim() !== '' && !allowedCharsRegex.test(pinCode.trim()))
            newErrors.pinCode = "Only (@&._-) special char. are allowed in PinCode";
        else if (pinCode.trim() !== '' && !allowedPinCodeRegex.test(pinCode.trim()))
            newErrors.pinCode = "Please enter correct PinCode";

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
            Location: location,
            Country: country,
            City: city,
            State: state,
            Area: area,
            PinCode: pinCode,
            LocationID: locId,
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
                                    <label className="form-label">Location*</label>
                                    <InputText
                                        name="location"
                                        value={location}
                                        invalid={errors.location}
                                        placeholder="Enter Location"
                                        onChange={(e) => {
                                            setLocation(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                location: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Country</label>
                                    <InputText
                                        name="country"
                                        value={country}
                                        invalid={errors.country}
                                        placeholder="Enter Country"
                                        onChange={(e) => {
                                            setCountry(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                country: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">State</label>
                                    <InputText
                                        name="state"
                                        value={state}
                                        invalid={errors.state}
                                        placeholder="Enter State"
                                        onChange={(e) => {
                                            setState(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                state: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">City</label>
                                    <InputText
                                        name="city"
                                        value={city}
                                        invalid={errors.city}
                                        placeholder="Enter City"
                                        onChange={(e) => {
                                            setCity(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                city: "",
                                            }))
                                        }}
                                    />
                                </div>

                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Area</label>
                                    <InputText
                                        name="area"
                                        value={area}
                                        invalid={errors.area}
                                        placeholder="Enter Area"
                                        onChange={(e) => {
                                            setArea(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                area: "",
                                            }))
                                        }}
                                    />
                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">PinCode</label>
                                    <InputText
                                        name="pinCode"
                                        value={pinCode}
                                        invalid={errors.pinCode}
                                        placeholder="Enter PinCode"
                                        onChange={(e) => {
                                            setPinCode(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                pinCode: "",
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
export default LocationForm;