import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import MasterLayout from "../MasterLayout";
import { confirmDialog } from "primereact/confirmdialog";
import { CreateProject, GetProject, deleteProjectById, getProjectById } from "../../../../services/master/masterServices";
import ProjectForm from "./ProjectForm";
import ProjectList from "./ProjectList";


const ProjectMaster = () => {
    const [projects, setProjects] = useState(null)
    const [projectDetail, setProjectDetail] = useState({})
    const [isEdit, setIsEdit] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    useEffect(() => {
        setIsSuccess(false)
        GetProject().then((data) => setProjects(data));
    }, [isSuccess]);
    const handelSubmit = async (obj) => {
       
        const res = await CreateProject(JSON.stringify(obj));
        //console.log(obj);
        if (res?.isSuccess) {
            setIsSuccess(true)
            setProjectDetail({})
            setIsEdit(false)
            toast.current.show({
                severity: "success",
                summary: obj.ProjectID
                    > 0 ? "Project Updated successfully!" : "Project Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Vendor " + res.errorMessages,
                life: 3000,
            });
        }
    }
    const edithandler = async (id) => {
        setIsEdit(true)
        await getProjectById({ ProjectID: id }).then((data) => setProjectDetail(data));
    }
    const deleteHandler = async (id) => {

        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteProjectById({ ProjectID: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Project deleted successfully!",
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
                        <ProjectForm projectDetail={projectDetail} OnAdd={handelSubmit} isEdit={isEdit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <ProjectList projects={projects} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}
export default ProjectMaster;