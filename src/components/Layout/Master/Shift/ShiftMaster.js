import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import { CreateShift, GetShift, deleteShiftById, getShiftById } from "../../../../services/master/masterServices";
import ShiftForm from "./ShiftForm";
import ShiftList from "./ShiftList";


const ShiftMaster = () => {
    const [shifts, setShifts] = useState(null)
    const [shiftDetail, setShiftDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetShift().then((data) => setShifts(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {
        //submit employee api
        const res = await CreateShift(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setShiftDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.id > 0 ? "Shift Name Updated successfully!" : "Shift Name Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Shift Name " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getShiftById({ Id: id }).then((data) => setShiftDetail(data));
    }
    const deleteHandler = async (id) => {
        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteShiftById({ Id: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Shift Name deleted successfully!",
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
                        <ShiftForm qual={shiftDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <ShiftList shifts={shifts} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default ShiftMaster;