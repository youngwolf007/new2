import DepartmentForm from "./DepartmentForm";
import DepartmentList from "./DepartmentList";
import MasterLayout from "../MasterLayout"
import { CreateDepartment, GetDepartment, deleteDepartmentById, getDepartmentById } from "../../../../services/master/masterServices";
import { useEffect, useRef, useState } from "react";
import { confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
const obj = {
    Department: '',
    DepartmentID: 0,
    compId: 0

};
const DepartmentMaster = () => {
    const [departments, setDepartments] = useState(null);
    const [deptDetail, setDeptDetail] = useState(obj)
    const [isSuccess, setIsSuccess] = useState(false)
    const [isEdit, setIsEdit] = useState(false)
    const toast = useRef(null);
    useEffect(() => {
        setIsSuccess(false)
        GetDepartment().then((data) => setDepartments(data));
    }, [isSuccess]);

    const edithandler = async (id) => {
        setIsEdit(true)
        await getDepartmentById({ DepartmentID: id }).then((data) => setDeptDetail(data));
    }
    const deleteHandler = async(id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteDepartmentById({ DepartmentID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Department deleted successfully!",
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
        const res = await CreateDepartment(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setDeptDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.DepartmentID > 0 ? "Department Updated successfully!" : "Department Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Department " + res.errorMessages,
                life: 3000,
            });
        }
    }
    return (
        <><Toast ref={toast} />
            <MasterLayout
                children={
                    <div className="container-fluid">
                        <DepartmentForm dept={deptDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <DepartmentList departments={departments} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}

export default DepartmentMaster;