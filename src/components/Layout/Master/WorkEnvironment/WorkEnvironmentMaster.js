import { useEffect, useRef, useState } from "react";
import WorkEnvironmentForm from "./WorkEnvironmentForm";
import WorkEnvironmentList from "./WorkEnvironmentList";
import { CreateWorkEnvironment, GetWorkEnvironment, deleteWorkEnvironmentById, getWorkEnvironmentById } from "../../../../services/master/masterServices";
import MasterLayout from "../MasterLayout";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";

const WorkEnvironmentMaster = () => {
    const [workEnvironments, setWorkEnvironments] = useState(null)
    const [workEnvironmentDetail, setWorkEnvironmentDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetWorkEnvironment().then((data) => setWorkEnvironments(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateWorkEnvironment(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setWorkEnvironmentDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.WorkEnvironmentID > 0 ? "WorkEnvironment Updated successfully!" : "WorkEnvironment Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "WorkEnvironment " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getWorkEnvironmentById({ WorkEnvironmentID: id }).then((data) => setWorkEnvironmentDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteWorkEnvironmentById({ WorkEnvironmentID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "WorkEnvironment deleted successfully!",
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
    const toast = useRef(null);
    return (
        <><Toast ref={toast} />
            <MasterLayout
                children={
                    <div className="container-fluid">
                        <WorkEnvironmentForm workDetail={workEnvironmentDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <WorkEnvironmentList workEnvironments={workEnvironments} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )

}
export default WorkEnvironmentMaster;