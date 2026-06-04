import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";

import { confirmDialog } from "primereact/confirmdialog"; 
import { CreateRequestType, GetRequestType, deleteRequestTypeById, getRequestTypeById } from "../../../../services/master/masterServices";
import RequestTypeForm from "./RequestTypeForm";
import RequestTypeList from "./RequestTypeList";


const RequestTypeMaster = () => {
    const [requestTypes, setRequestTypes] = useState(null)
    const [requestTypeDetail, setRequestTypeDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetRequestType().then((data) => setRequestTypes(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateRequestType(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setRequestTypeDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.RequestTypeID > 0 ? "RequestType Updated successfully!" : "RequestType Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "RequestType " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getRequestTypeById({ RequestTypeID: id }).then((data) => setRequestTypeDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteRequestTypeById({ RequestTypeID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "RequestType deleted successfully!",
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
                        <RequestTypeForm reqType={requestTypeDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <RequestTypeList requestTypes={requestTypes} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default RequestTypeMaster;