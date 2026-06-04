import React, { useEffect, useState } from "react";
import EmployeeHeader from "./CandidateHeader";
import DocumentAccordion from "./DocumentAccordion";
import DocumentSection from "./DocumentSection";
import FooterActions from "./FooterActions";
import { TabView, TabPanel } from "primereact/tabview";

import { GetCandidateByID,FinalyRejectedByHr, FinalyAcceptedByHr} from "../../../../services/HR/CandidateService";
import ReviewerEntry from "../../../ReviewerEntry";
import { getFileByCandidateID, GetFormDataInfoByCandId, VerifyForm } from "../../../../services/piForm/piFormService";
import PIFormRenderer from "../../../PIForm/PIFormRenderer";
export default function EmployeeDocSidebar({ selectedCandidate, toast, confirmDialog, docType, candidates }) {
    const status=candidates?.find(c=>c.candidateID===selectedCandidate)?.status || "No"
    const [offerName, setOfferName] = useState('');
    const [candidateStatus, setCandidateStatus] = useState(status);
    const [canData, setCanData] = useState({});
    const [activeIndex, setActiveIndex] = useState(0);
    const fetchFormData = async (offerType) => {
        //console.log(canData);
        if(!offerType || offerType !== 'PreOffer' && offerType !== 'PostOffer')
        throw new Error('invalid type');
        if(!selectedCandidate)
        throw new Error('invalid candidateid');
        try {
        //await new Promise(resolve => setTimeout(resolve, 300));
        var data = await GetFormDataInfoByCandId(offerType,selectedCandidate);
        // console.log(data);
        return data;
        } catch (error) {
            console.error("Error fetching form data:", error);
            return [];
        }
        finally
        {
         setOfferName(offerType);
        }
       
    };
    // Method to load files - will be passed as onFetchFile prop to PIFormRenderer
    const loadFile = async (formName, formUID, filename) => {
    try {
        const url = await getFileByCandidateID(selectedCandidate,formName, formUID, filename);
        return url;
    } catch (error) {
        console.error("Error loading file:", error);
        // Return null to indicate failure
        return null;
    }
    };
    const isLock = (docType==2 && offerName==='PreOffer') || (docType==1 && offerName==='PostOffer') || candidateStatus==='Verified' || candidateStatus==='Accepted';
    const handleOnReject = async () => {
        confirmDialog({
            message: "Are you sure you want to send an email to the candidate for all rejected form.?",
            header: "Reminder Email",
            icon: "pi pi-info-circle",
            defaultFocus: "reject",
            acceptClassName: "p-button-danger",
            accept: async () => {
                const res = await FinalyRejectedByHr(selectedCandidate, offerName);
                if (res == "Success" || res == "success") {
                    toast.current?.show({ severity: 'success', summary: 'Message', detail: 'Email Successfully Sent.' });
                }
                else if (res == "All Verified")
                {
                     toast.current?.show({ severity: 'success', summary: 'Message', detail: 'Status Update Successfully.' });
                }
                else {
                    toast.current?.show({ severity: 'warn', summary: 'Message.', detail: 'Server is busy please try after sometimes.' });

                }
            },
                   
        });
            
    };
    const handleonVerify = async () => {
        const confirmed = window.confirm('Are you Sure you want to send an email to the Candidate for all accepted form.?');
        if (!confirmed) {
            return;
        }
        try {
            var data = await FinalyAcceptedByHr(selectedCandidate);
            if (data == "Success" || data == "success") {
                toast.current?.show({ severity: 'warn', summary: 'Message', detail: 'Email Successfully Sent.' });
            }
            else {
                toast.current?.show({ severity: 'warn', summary: 'Message.', detail: 'Server is busy please try after sometimes.' });
            }
        } catch (error) {
            console.error("Error fetching form data:", error);
            return [];
        }
    };

    const handleFormVerify = async(formName,formUID,status,remarks='')=>{
        const res = await VerifyForm(formName,formUID,selectedCandidate,status,remarks);
        console.log("response:", res);
        return res;    
    };
    const handleFormSkip = async(formName,formUID,remarks)=>{
        const res = await VerifyForm(formName,formUID,selectedCandidate,'skip',remarks);
        console.log("response:", res);
        return res;    
    };
    useEffect(() => {  
        GetCandidateByID(selectedCandidate).then((data) => setCanData(data))

    }, [])
    return (
        <div className="employee-docs container">
            {/* Header (name/email/phone + counters) */}
            {/* <EmployeeHeader data={canData} /> */}
            {/* Centered segmented tabs */}
            
            <div className="capsule-tab-wrapper">
                <TabView
                    activeIndex={activeIndex}
                    onTabChange={(e) => setActiveIndex(e.index)}
                    className="capsule-tabs"
                >
                    <TabPanel header="Pre-Offer Document">
                        <div className="accordion" id="employeeAccordion">
                            <PIFormRenderer
                                onFetchFormData={() => fetchFormData('PreOffer')}
                                onFetchFile={loadFile}
                                role={'hr'}
                                onFormSkip={handleFormSkip}
                                onFormVerify={handleFormVerify}
                                longscroll={true}
                                employee={canData}
                                initialFilter={'none'}
                                disableModeChange={isLock}
                            />
                        </div>
                    </TabPanel>
                    <TabPanel header="Post-Offer Document" disabled={docType==1 || candidateStatus==="Initiated"} >
                        <div className="accordion" id="employeeAccordion">
                            <PIFormRenderer
                                onFetchFormData={()=>fetchFormData('PostOffer')}
                                onFetchFile={loadFile}
                                role={'hr'}
                                onSaveForm={()=>console.log("Save")}
                                onUpdateForm={()=>console.log("update")}
                                onFormSkip={handleFormSkip}
                                onFormVerify= {handleFormVerify}
                                longscroll={true}
                                employee={canData}
                                initialFilter={'none'}
                                disableModeChange={isLock}
                            />
                        </div>
                    </TabPanel>
                </TabView>
            </div>
            {/* Footer buttons */}
            {!isLock && (<FooterActions onReject={handleOnReject} onVerify={handleonVerify} />)}
           
        </div>
    );
}