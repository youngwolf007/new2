import { Toast } from "primereact/toast";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import { CreateSkill, GetSkill, deleteSkillById, getSkillById } from "../../../../services/master/masterServices";
import SkillForm from "./SkillForm";

const LazyComponent = lazy(() => import('./SkillList'));




const SkillMaster = () => {
    const [skills, setSkills] = useState(null)
    const [skillDetail, setSkillDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetSkill().then((data) => setSkills(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {

        //submit employee api
        const res = await CreateSkill(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setSkillDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.SkillID > 0 ? "Skill Updated successfully!" : "Skill Added successfully!",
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
        await getSkillById({ SkillID: id }).then((data) => setSkillDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteSkillById({ SkillID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Skill deleted successfully!",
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
                        <SkillForm skillDetail={skillDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <Suspense fallback={<div>Loading.....</div>}>
                                    <LazyComponent skills={skills} onEdit={edithandler} onDelete={deleteHandler} />
                                </Suspense>
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default SkillMaster;