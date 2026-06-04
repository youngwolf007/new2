
import { useEffect, useRef, useState } from "react";
import { Toast } from "primereact/toast";
import AppConfigList from "./AppConfigList";
import AppConfigForm from "./AppConfigForm";
import MasterLayout from "./MasterLayout"
import { confirmDialog } from "primereact/confirmdialog";
import { UpdateConfigurations, GetAppConfig, deleteConfigurationById, getConfigurationById } from "../../../../services/HR/CandidateService";
const obj = {
    configValue: '',
    configId: 0
};
const AppConfigMaster = () => {
    const [configurations, setConfigurations] = useState(null);
    const [configDetail, setConfigDetail] = useState(obj)
    const [isSuccess, setIsSuccess] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const toast = useRef(null);
    useEffect(() => {
        setIsSuccess(false)
        GetAppConfig().then((data) => setConfigurations(data));
    }, [isSuccess]);

    const edithandler = async (id) => {
        setIsEdit(true)
        await getConfigurationById({ ConfigId: id }).then((data) => setConfigDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteConfigurationById({ ConfigId: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Configuration deleted successfully!",
                        life: 3000,
                    });
                } else {
                    toast.current.show({
                        severity: "error",
                        summary:
                            res?.errorMessages == null
                                ? "something went wrong!"
                                : res.errorMessages,
                        life: 3000,
                    });
                }
            },
            reject: () => {

            },
        });
    }
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await UpdateConfigurations(JSON.stringify(obj));
        if (res?.isSuccess) {
            setIsSuccess(true)
            setConfigDetail({})
            setIsEdit(false)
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
                        : "Configuration " + res.errorMessages,
                life: 3000,
            });
        }
    }
    return (
        <><Toast ref={toast} />
            <MasterLayout
                children={
                    <div className="container-fluid">
                        <AppConfigForm configurations={configurations} config={configDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <AppConfigList configurations={configurations} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}

export default AppConfigMaster;