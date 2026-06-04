import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
//import { GetAppConfig } from "../../../../services/HR/CandidateService";
import { isNumeric } from "validator";

const AppConfigForm = ({ configurations, config, OnAdd, isEdit }) => {
    const [configValue, setConfigValue] = useState("");
    const [configId, setConfigId] = useState(0);
    const [errors, setErrors] = useState({});
    //const [configOption, setConfigOption] = useState(configurations)

    const toast = useRef(null);

    useEffect(() => {
        // GetAppConfig().then(data => setConfigOption(data)) 
        setConfigValue(config[0]?.duration ? config[0].duration : '');
        setConfigId(config[0]?.configId ? configurations.filter(item => item.configId === config[0]?.configId)[0] : {})
    }, [config])
    const handelSubmit = async (e) => {
        e.preventDefault();

        let newErrors = {};

        if (Object.keys(configId).length === 0)
            newErrors.compId = "Configuration Type is required";
        if (configValue.trim() === '') newErrors.configValue = "config Value is required";
        else if (+!isNumeric(configValue) || isNumeric(configValue) > 10000)
            newErrors.configValue = "Please enter valid config value";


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
            Duration: configValue,
            ConfigId: configId.configId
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
                                    <label className="form-label">Select Configuration *</label>
                                    <Dropdown
                                        required
                                        name="configId"
                                        value={configId}
                                        invalid={errors.configId}
                                        onChange={(e) => {
                                            setConfigId(e.target.value);
                                            setErrors((prev) => ({
                                                ...prev,
                                                configId: "",
                                            }))
                                        }}
                                        options={configurations}
                                        optionLabel="configName"
                                        placeholder="Select Configuration"
                                    />

                                </div>
                                <div className="col-md-3 d-flex flex-column">
                                    <label className="form-label">Configuration Value *</label>
                                    <InputText
                                        name="configValue"
                                        value={configValue}
                                        invalid={errors.department}
                                        placeholder="Please enter"
                                        onChange={(e) => {
                                            setConfigValue(e.target.value)
                                            setErrors((prev) => ({
                                                ...prev,
                                                configValue: "",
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
                                        Update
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

export default AppConfigForm;