import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import DesignationForm from "./DesignationForm";
import DesignationList from "./DesignationList";

import { confirmDialog } from "primereact/confirmdialog";
import { CreateDesignation, GetDesignation, deleteDesignationById, getDesignationById } from "../../../../services/master/masterServices";

const DesignationMaster = () => {
    const [designations, setDesignations] = useState(null)
    const [desgDetail, setDesgDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetDesignation().then((data) => setDesignations(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateDesignation(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setDesgDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.DesignationID > 0 ? "Designation Updated successfully!" : "Designation Added successfully!",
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
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getDesignationById({ DesignationID: id }).then((data) => setDesgDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteDesignationById({ DesignationID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Designation deleted successfully!",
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
                        <DesignationForm desg={desgDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <DesignationList designations={designations} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default DesignationMaster;