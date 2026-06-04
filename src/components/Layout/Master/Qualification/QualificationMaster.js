import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";

import { confirmDialog } from "primereact/confirmdialog";
import { CreateQualification, GetQualification, deleteQualificationById, getQualificationById } from "../../../../services/master/masterServices";
import QualificationForm from "./QualificationForm";
import QualificationList from "./QualificationList";


const QualificationMaster = () => {
    const [qualifications, setQualifications] = useState(null)
    const [qualificationDetail, setQualificationDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetQualification().then((data) => setQualifications(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateQualification(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setQualificationDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.QualificationID > 0 ? "Qualification Updated successfully!" : "Qualification Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Qualification " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getQualificationById({ QualificationID: id }).then((data) => setQualificationDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteQualificationById({ QualificationID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Qualification deleted successfully!",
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
                        <QualificationForm qual={qualificationDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <QualificationList qualifications={qualifications} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default QualificationMaster;