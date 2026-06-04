import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "./MasterLayout";
import PIConfigForm from "./PIConfigForm";
import { AddPIFormConfiguration } from "../../../../services/HR/CandidateService";

const PIConfigMaster = () => {
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
    }, [isSuccess]);
    const handelSubmit = async (obj) => {
        //submit employee api
        const res = await AddPIFormConfiguration(obj);

        if (res?.isSuccess) {
            setIsSuccess(true)
            toast.current.show({
                severity: "success",
                summary: "Configuration Updated successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Form " + res.errorMessages,
                life: 3000,
            });
        }
    }

    const toast = useRef(null);
    return (
        <><Toast ref={toast} />
            <MasterLayout
                children={
                    <div className="container-fluid">
                        <PIConfigForm OnAdd={handelSubmit} />

                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default PIConfigMaster;