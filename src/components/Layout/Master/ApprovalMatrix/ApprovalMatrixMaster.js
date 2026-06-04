import { Toast } from "primereact/toast";
import { Suspense, useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import { CreateApprovalMatrix, GetApprovalMatrix, deleteApprovalMatrixById, getApprovalMatrixById } from "../../../../services/master/masterServices";
import ApprovalMatrixForm from "./ApprovalMatrixForm";
import ApprovalMatrixList from "./ApprovalMatrixList";


const ApprovalMatrixMaster = () => {
    const [matrixes, setMatrixes] = useState(null)
    const [matrixDetail, setMatrixDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetApprovalMatrix().then((data) => setMatrixes(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {
        //console.log(obj)
        //submit employee api
        const res = await CreateApprovalMatrix(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setMatrixDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.MatrixId > 0 ? "Matrix Updated successfully!" : "Matrix Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Matrix " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getApprovalMatrixById({ MatrixId: id }).then((data) => setMatrixDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteApprovalMatrixById({ MatrixId: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Matrix deleted successfully!",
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
                        <ApprovalMatrixForm matrixDetail={matrixDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <Suspense fallback={<div>Loading.....</div>}>
                                    <ApprovalMatrixList matrixes={matrixes} onEdit={edithandler} onDelete={deleteHandler} />
                                </Suspense>
                            </div>
                        </div>
                    </div >
                }
            ></MasterLayout >
        </>
    )
}
export default ApprovalMatrixMaster;