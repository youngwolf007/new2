import CompanyForm from "./CompanyForm"
import CompanyList from "./CompanyList"
import MasterLayout from "../MasterLayout"
import { useEffect, useRef, useState } from "react";
import { CreateCompany, GetCompany, deleteCompanyById, getCompanyById } from "../../../../services/master/masterServices";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";
const obj = {
    companyName: '',
    address: '',
    compId: 0

};
const CompanyMaster = () => {
    const [companies, setCompanies] = useState(null);
    const [compDetail, setCompDetail] = useState(obj)
    const [isSuccess, setIsSuccess] = useState(false)
    const toast = useRef(null);
    useEffect(() => {
        setIsSuccess(false)
        GetCompany().then((data) => setCompanies(data));
    }, [isSuccess]);

    const edithandler = async (id) => {
        await getCompanyById({ compId: id }).then((data) => setCompDetail(data));
    }
    const deleteHandler = (id) => {
        confirmDialog({
            message: "Do you want to delete this record?",
            header: "Delete Confirmation",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await deleteCompanyById({ compId: id, isActive: 0 });
                if (res?.isSuccess) {
                    setIsSuccess(true)
                    toast.current.show({
                        severity: "success",
                        summary: "Company deleted successfully!",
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
        const res = await CreateCompany(JSON.stringify(obj));

        if (res?.isSuccess) {
            setIsSuccess(true)
            setCompDetail({})
            toast.current.show({
                severity: "success",
                summary: obj.compId > 0 ? "Company Updated successfully!" : "Company Added successfully!",
                life: 3000,
            });
        } else {
            toast.current.show({
                severity: "error",
                summary:
                    res?.errorMessages == null
                        ? "something went wrong!"
                        : "Company "+res.errorMessages,
                life: 3000,
            });
        }
    }
    return (
        <>
            <Toast ref={toast} />
            <MasterLayout
                children={
                    <div className="container-fluid">
                        <CompanyForm comp={compDetail} OnAdd={handelSubmit} />
                        <div className="row h-100 mt-2">
                            <div className="col-sm-12 col-xl-12">
                                <CompanyList companies={companies} onEdit={edithandler} onDelete={deleteHandler} />
                            </div>
                        </div>
                    </div>
                }
            ></MasterLayout>
        </>
    )
}

export default CompanyMaster;