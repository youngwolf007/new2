import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import { CreateUserType, GetUserType, deleteUserTypeById, getUserTypeById } from "../../../../services/master/masterServices";
import UserTypeForm from "./UserTypeForm";
import UserTypeList from "./UserTypeList";


const UserTypeMaster = () => {
    const [userTypes, setUserTypes] = useState(null)
    const [userTypeDetail, setUserTypesDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetUserType().then((data) => setUserTypes(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {
       
        //submit employee api
        const res = await CreateUserType(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setUserTypesDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.iD > 0 ? "UserType Updated successfully!" : "UserType Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "UserType " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getUserTypeById({ UserTypeID: id }).then((data) => setUserTypesDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteUserTypeById({ UserTypeID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "UserType deleted successfully!",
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
                        <UserTypeForm userTypeDetail={userTypeDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <UserTypeList userTypes={userTypes} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default UserTypeMaster;