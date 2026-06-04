import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import RoleForm from "./RoleForm";
import RoleList from "./RoleList";
import { CreateRole, GetRole, deleteRoleById, getRoleById } from "../../../../services/master/masterServices";


const RoleMaster = () => {
    const [roles, setRoles] = useState(null)
    const [roleDetail, setRoleDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetRole().then((data) => setRoles(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateRole(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setRoleDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.roleID > 0 ? "Role Updated successfully!" : "role Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Role " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getRoleById({ roleID: id }).then((data) => setRoleDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteRoleById({ roleID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Role deleted successfully!",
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
                        <RoleForm roleDetail={roleDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <RoleList roles={roles} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default RoleMaster;