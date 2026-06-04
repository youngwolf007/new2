import React, { useEffect, useState, useRef } from "react";
import ProfileCard from "./ProfileCard";
import FamilyDetails from "./FamilyDetails";
import OtherDetails from "./OtherDetails";
import { Toast } from "primereact/toast";
import Documents from "./Documents";
import { TabView, TabPanel } from "primereact/tabview";
import "./css/emp-deatils.css";
import "./css/tabFixed.css";
import EmpHeader from "./EmpEducation/EmpHeader";
import PassportDetails from "./Passport/PassportDetails";
import EducationModal from "./EmpEducation/EducationModal";
import WorkExpModal from "./WrokExp/WorkExpModal";
import DeclarationCard from "./DeclarationCard";
import Section from "../../PIForm/Section";
import {
  getFileByCandidateID,
  VerifyForm,
  GetAllBgvConfigurationFormName,
  GetAllBvpReportDetailsByCandidateId,
} from "../../../services/piForm/piFormService";
import {
  GetCandidateByID,
  FinalyRejectedByHr,
} from "../../../services/HR/CandidateService";
import VariablePay from "./Variable/VariablePay";
import StocksData from "./Stock/StocksData";
import SalaryProof from "./SalaryProof/SalaryProof";
import { confirmDialog } from "primereact/confirmdialog";
import { set } from "../../../utils/tokenUtils";
import BvgReport from "./Bvg/BvgReport";
export default function EmployeeProfile({
  onCandidateBack,
  selectedCandidate,
  onFetchFormData,
  docType,
}) {
  const hasOtherDetails = true; // Replace with actual condition
  const [activeIndex, setActiveIndex] = useState(0);
  const [formData, setFormData] = useState([]);
  const [imageUrl, setImageUrl] = useState(null);
  const toast = React.useRef(null);
  const [canData, setCanData] = useState({});
  const [refreshRemarks, setRefreshRemarks] = useState(false);
  const [offerNameMaster, setOfferNameMaster] = useState("");
  const [offerName, setOfferName] = useState("");
  const [isPostDisable, setIsPostDisable] = useState(false);
  const [isBGVDisable, setIsBVGDisable] = useState(false);
  const [configurationData, setConfigurationData] = useState([]);
  const [reportHistoryData, setReportHistoryData] = useState([]);
  const handleRefresh = () => {
    setRefreshRemarks((prev) => !prev); // toggle to trigger reload
  };

  useEffect(() => {
    GetCandidateByID(selectedCandidate).then((data) => setCanData(data));
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        let OfferTypeName = "";
        if (activeIndex === 0) {
          OfferTypeName = "PreOffer";
        } else if (activeIndex === 1) {
          OfferTypeName = "PostOffer";
        } else if (activeIndex === 2) {
          OfferTypeName = "All";
        }
        const dataAll = await onFetchFormData(OfferTypeName);
        setFormData(dataAll);
        setOfferName(OfferTypeName);

        if (docType === 1) {
          setOfferNameMaster("PreOffer");
          setIsPostDisable(true);
          setIsBVGDisable(true)
        }
        else if (docType === 2) {
          setOfferNameMaster("PostOffer");
          setIsPostDisable(false);
          setIsBVGDisable(true)
        }
        else {
          setOfferNameMaster("BVG");
          setIsPostDisable(false);
          setIsBVGDisable(false)
        }
      } catch (err) {
        console.log(err);
      }
    };
    loadData();
  }, [activeIndex, refreshRemarks]);

  useEffect(() => {
    const fetchingReportData = async () => {
      const data = await GetAllBvpReportDetailsByCandidateId(selectedCandidate);
      setReportHistoryData(data);

    }
    fetchingReportData();
  }, [activeIndex]);

  useEffect(() => {
    const fetchingconfig = async () => {
      const data = await GetAllBgvConfigurationFormName(selectedCandidate);
      setConfigurationData(data.result || []);
    }
    fetchingconfig();
  }, [activeIndex]);
  const hasform = (name) => configurationData?.some(f => f.formName === name)

  const formNames = formData?.flatMap((section) =>
    section.subForms?.map((f) => f.formName)
  );
  const getFormDataByName = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm?.subForms?.find((f) => f.formName === formName);
      let json = form?.jsonData ? JSON.parse(form.jsonData) : {};
      json.remarks = form.remarks;
      json.formUID = form.formUID;
      json.formName = form.formName;
      json.status = form.status;
      return json;
    } catch (err) {
      console.log(err);
    }
  };
  const getFormDataByNameIdentityProof = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm.subForms?.find((f) => f.formName === formName);
      if (!form || !form.jsonData) return {};
      const parsedData = JSON.parse(form.jsonData);
      parsedData.formUID = form.formUID;
      parsedData.status = form.status;
      parsedData.formName = form.formName;
      const documentsArray = form.documents ? form.documents.split(",") : [];
      parsedData.documents = documentsArray.map((file) => ({
        name: file.split(".").slice(0, -1).join("."),
        size: "110 KB",
        fileUrl: file,
      }));
      return parsedData;
    } catch (err) {
      console.log(err);
    }
  };

  const getStockEquality = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm.subForms?.find((f) => f.formName === formName);
      if (!form || !form.jsonData) return {};
      const parsedData = JSON.parse(form.jsonData);
      parsedData.formUID = form.formUID;
      parsedData.status = form.status;
      parsedData.formName = form.formName;
      const documentsArray = form.documents ? form.documents.split(",") : [];
      parsedData.documents = documentsArray.map((file) => ({
        name: file.split(".").slice(0, -1).join("."),
        size: "110 KB",
        imageUrl: file,
      }));
      return parsedData;
    } catch (err) {
      console.log(err);
    }
  };

  const getSalarySlipyProof = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm.subForms?.find((f) => f.formName === formName);
      if (!form || !form.jsonData) return {};
      const parsedData = JSON.parse(form.jsonData);
      parsedData.formUID = form.formUID;
      parsedData.status = form.status;
      parsedData.formName = form.formName;
      const documentsArray = form.documents ? form.documents.split(",") : [];
      parsedData.SalarySlips = parsedData.SalarySlips.map((item) => {
        const matchedFiles = documentsArray.find((doc) =>
          doc.startsWith(item.EntryId)
        );
        return {
          ...item,
          imageUrl: matchedFiles || "",
          name: matchedFiles.replace(`${item.EntryId}_`, ""),
        };
      });
      return parsedData;
    } catch (err) {
      console.log(err);
    }
  };

  const getFormDataByNameEmployementDetails = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm.subForms?.find((f) => f.formName === formName);
      if (!form || !form.jsonData) return {};
      const parsedData = JSON.parse(form.jsonData);
      const documentsArray = form.documents ? form.documents.split(",") : [];
      if (parsedData.EmploymentHistory) {
        parsedData.EmploymentHistory = parsedData.EmploymentHistory.map(
          (item) => {
            const matchedFiles = documentsArray.filter((doc) =>
              doc.startsWith(item.EntryId)
            );
            return {
              ...item,
              documents: matchedFiles.map((file) => ({
                name: file.replace(`${item.EntryId}-`, ""),
                size: "110 KB",
                imageUrl: file,
              })),
              formUID: form.formUID,
              status: form.status,
              formName: form.formName,
            };
          }
        );
      } else if (parsedData.LastEmployer) {
      }
      return parsedData;
    } catch (err) {
      console.log(err);
    }
  };

  const getFormDataByNameEducational = (sectionName, formName) => {
    try {
      const sectionForm = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm) return {};
      const form = sectionForm.subForms?.find((f) => f.formName === formName);
      if (!form || !form.jsonData) return {};

      const parsedData = JSON.parse(form.jsonData);
      const documentsArray = form.documents ? form.documents.split(",") : [];
      if (parsedData.EducationHistory) {
        parsedData.EducationHistory = parsedData.EducationHistory.map(
          (item) => {
            const matchedFiles = documentsArray.filter((doc) =>
              doc.startsWith(item.EntryId)
            );
            return {
              ...item,
              documents: matchedFiles.map((file) => ({
                name: file.replace(`${item.EntryId}-`, ""),
                size: "110 KB",
                imageUrl: file,
              })),
              formUID: form.formUID,
              status: form.status,
              formName: form.formName,
            };
          }
        );
      }
      return parsedData;
    } catch (err) {
      console.log(err);
    }
  };
  const getCandidateImageName = async (sectionName, formName) => {
    try {
      const sectionForm1 = formData.find((f) => f.sectionName === sectionName);
      if (!sectionForm1) return {};
      const form1 = sectionForm1?.subForms?.find(
        (f) => f.formName === formName
      );
      const url = await getFileByCandidateID(
        selectedCandidate,
        formName,
        form1.formUID,
        form1.documents
      );
      return url;
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    const fetchImage = async () => {
      try {
        const sectionForm1 = formData.find(
          (f) => f.sectionName === "PersonalInformation"
        );
        if (!sectionForm1) return {};
        const form1 = sectionForm1?.subForms?.find(
          (f) => f.formName === "ApplicantDetails"
        );
        const url = await getFileByCandidateID(
          selectedCandidate,
          "ApplicantDetails",
          form1.formUID,
          form1.documents
        );
        setImageUrl(url);
      } catch (err) {
        console.log(err);
      }
    };
    fetchImage();
  }, [formData]);

  const handleOnReject = async () => {
    confirmDialog({
      message:
        "Are you sure you want to send an email to the candidate for all rejected form.?",
      header: "Reminder Email",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept: async () => {
        const res = await FinalyRejectedByHr(
          selectedCandidate,
          offerNameMaster
        );
        if (res == "Success" || res == "success") {
          toast.current?.show({
            severity: "success",
            summary: "Message",
            detail: "Email Successfully Sent.",
          });
        } else if (res == "All Verified") {
          toast.current?.show({
            severity: "success",
            summary: "Message",
            detail: "Status Update Successfully.",
          });
        } else {
          toast.current?.show({
            severity: "warn",
            summary: "Message.",
            detail: "Server is busy please try after sometimes.",
          });
        }
      },
    });
  };

  const sentinelRef = useRef(null);
  const tabViewRef = useRef(null);

  // Move nav container into header
  useEffect(() => {
    const moveNavContainerToHeader = () => {
      const navContainer = document.querySelector('.p-tabview-nav-container');
      const header = document.querySelector('.employee-docs__header');

      if (navContainer && header) {
        // Check if nav container is not already in header
        if (!header.contains(navContainer)) {
          header.appendChild(navContainer);
        }
      }
    };

    // Move immediately
    moveNavContainerToHeader();

    // Also move after a short delay to ensure DOM is ready
    const timeout = setTimeout(moveNavContainerToHeader, 100);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div className="employee-all-details emp-topTab">
      <Toast ref={toast} position="top-right" />
      <EmpHeader onCandidateBack={onCandidateBack} formData={formData} />
      <div className="row g-2">
        {/* Left Column */}
        <div className="col-lg-3">
          <ProfileCard
            data={getFormDataByName("PersonalInformation", "ApplicantDetails")}
            resDetails={getFormDataByName(
              "PersonalInformation",
              "ResidentDetails"
            )}
            candidateImage={imageUrl}
            selectedCandidate={selectedCandidate}
            toast={toast}
            canData={canData}
            refreshRemarks={refreshRemarks}
            handleRefresh={handleRefresh}
          />
        </div>
        {/* Middle Column */}
        <div className="col-lg-9">

          <div ref={tabViewRef} className="capsule-tab-wrapper">
            <div ref={sentinelRef} />
            <TabView
              activeIndex={activeIndex}
              onTabChange={(e) => setActiveIndex(e.index)}
              className="capsule-tabs"
            >
              <TabPanel header="Pre Offer">
                <div className="row g-2">
                  {formNames.includes("FamilyDetails") && (
                    <div className="col-md-12">
                      <FamilyDetails
                        data={getFormDataByName(
                          "PersonalInformation",
                          "FamilyDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        dataContact={getFormDataByName(
                          "PersonalInformation",
                          "ContactDetails"
                        )}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("EducationDetails") && (
                    <div className="col-md-12">
                      <EducationModal
                        dataEducation={getFormDataByNameEducational(
                          "EducationDetail",
                          "EducationDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {(formNames.includes("PanDetails") ||
                    formNames.includes("AdharDetails")) && (
                      <div className="col-md-12">
                        <Documents
                          datadocumentPan={getFormDataByNameIdentityProof(
                            "IdentityProof",
                            "PanDetails"
                          )}
                          datadocumentAdhar={getFormDataByNameIdentityProof(
                            "IdentityProof",
                            "AdharDetails"
                          )}
                          selectedCandidate={selectedCandidate}
                          toast={toast}
                          refreshRemarks={refreshRemarks}
                          handleRefresh={handleRefresh}
                        />
                      </div>
                    )}

                  {formNames.includes("PassportDetails") && (
                    <div className="col-md-12">
                      <PassportDetails
                        dataPassport={getFormDataByNameIdentityProof(
                          "IdentityProof",
                          "PassportDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("OtherDetails") && (
                    <div className="col-md-12">
                      <OtherDetails
                        dataOtherDetails={getFormDataByName(
                          "PersonalInformation",
                          "OtherDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("EmploymentDetails") && (
                    <div className="col-md-12">
                      <WorkExpModal
                        dataLastEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "LastEmploymentDetails"
                        )}
                        dataEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "EmploymentDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}
                  {formNames.includes("VariablePayDetails") && (
                    <div className="col-md-12">
                      <VariablePay
                        dataVariablePay={getStockEquality(
                          "SalaryProof",
                          "VariablePayDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("VariablePayDetails") && (
                    <div className="col-md-12">
                      <StocksData
                        datastockPay={getStockEquality(
                          "SalaryProof",
                          "StockEquityDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("SalarySlipsDetails") && (
                    <div className="col-md-12">
                      <SalaryProof
                        dataSalaryProof={getSalarySlipyProof(
                          "SalaryProof",
                          "SalarySlipsDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}
                </div>
              </TabPanel>
              <TabPanel header="Post Offer" disabled={isPostDisable}>
                <div className="row g-2">
                  {formNames.includes("FamilyDetails") && (
                    <div className="col-md-12">
                      <FamilyDetails
                        data={getFormDataByName(
                          "PersonalInformation",
                          "FamilyDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        dataContact={getFormDataByName(
                          "PersonalInformation",
                          "ContactDetails"
                        )}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {(formNames.includes("PanDetails") ||
                    formNames.includes("AdharDetails")) && (
                      <div className="col-md-12">
                        <Documents
                          datadocumentPan={getFormDataByNameIdentityProof(
                            "IdentityProof",
                            "PanDetails"
                          )}
                          datadocumentAdhar={getFormDataByNameIdentityProof(
                            "IdentityProof",
                            "AdharDetails"
                          )}
                          selectedCandidate={selectedCandidate}
                          toast={toast}
                          refreshRemarks={refreshRemarks}
                          handleRefresh={handleRefresh}
                        />
                      </div>
                    )}

                  {formNames.includes("EducationDetails") && (
                    <div className="col-md-12">
                      <EducationModal
                        dataEducation={getFormDataByNameEducational(
                          "EducationDetail",
                          "EducationDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}
                  {formNames.includes("EmploymentDetails") && (
                    <div className="col-md-12">
                      <WorkExpModal
                        dataLastEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "LastEmploymentDetails"
                        )}
                        dataEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "EmploymentDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("PassportDetails") && (
                    <div className="col-md-12">
                      <PassportDetails
                        dataPassport={getFormDataByNameIdentityProof(
                          "IdentityProof",
                          "PassportDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("VariablePayDetails") && (
                    <div className="col-md-12">
                      <VariablePay
                        dataVariablePay={getStockEquality(
                          "SalaryProof",
                          "VariablePayDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("VariablePayDetails") && (
                    <div className="col-md-12">
                      <StocksData
                        datastockPay={getStockEquality(
                          "SalaryProof",
                          "StockEquityDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}

                  {formNames.includes("SalarySlipsDetails") && (
                    <div className="col-md-12">
                      <SalaryProof
                        dataSalaryProof={getSalarySlipyProof(
                          "SalaryProof",
                          "SalarySlipsDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}
                </div>
              </TabPanel>
              <TabPanel header="BVG" disabled={isBGVDisable}>
                <div className="row g-2">
                  <div className="col-md-12">
                    <BvgReport reportHistoryData={reportHistoryData} selectedCandidate={selectedCandidate} />
                  </div>

                  {hasform("FamilyDetails") && (
                    <div className="col-md-12">
                      <FamilyDetails
                        data={getFormDataByName(
                          "PersonalInformation",
                          "FamilyDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        dataContact={getFormDataByName(
                          "PersonalInformation",
                          "ContactDetails"
                        )}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}

                  {hasform("FamilyDetails") && (
                    <div className="col-md-12">
                      <EducationModal
                        dataEducation={getFormDataByNameEducational(
                          "EducationDetail",
                          "EducationDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}


                  {hasform("PanDetails") && (
                    <div className="col-md-12">
                      <Documents
                        datadocumentPan={getFormDataByNameIdentityProof(
                          "IdentityProof",
                          "PanDetails"
                        )}
                        datadocumentAdhar={getFormDataByNameIdentityProof(
                          "IdentityProof",
                          "AdharDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>
                  )}


                  {hasform("PassportDetails") && (
                    <div className="col-md-12">
                      <PassportDetails
                        dataPassport={getFormDataByNameIdentityProof(
                          "IdentityProof",
                          "PassportDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}


                  {hasform("OtherDetails") && (
                    <div className="col-md-12">
                      <OtherDetails
                        dataOtherDetails={getFormDataByName(
                          "PersonalInformation",
                          "OtherDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}


                  {hasform("LastEmploymentDetails") && (
                    <div className="col-md-12">
                      <WorkExpModal
                        dataLastEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "LastEmploymentDetails"
                        )}
                        dataEmployement={getFormDataByNameEmployementDetails(
                          "EmploymentHistory",
                          "EmploymentDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}

                  {hasform("VariablePayDetails") && (

                    <div className="col-md-12">
                      <VariablePay
                        dataVariablePay={getStockEquality(
                          "SalaryProof",
                          "VariablePayDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}


                  {hasform("StockEquityDetails") && (
                    <div className="col-md-12">
                      <StocksData
                        datastockPay={getStockEquality(
                          "SalaryProof",
                          "StockEquityDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}

                  {hasform("SalarySlipsDetails") && (
                    <div className="col-md-12">
                      <SalaryProof
                        dataSalaryProof={getSalarySlipyProof(
                          "SalaryProof",
                          "SalarySlipsDetails"
                        )}
                        selectedCandidate={selectedCandidate}
                        toast={toast}
                        refreshRemarks={refreshRemarks}
                        handleRefresh={handleRefresh}
                      />
                    </div>)}

                </div>
              </TabPanel>
            </TabView>
            <div className="row g-2 mt-1 mb-5">
              <div className="col-md-12">
                <DeclarationCard
                  data={getFormDataByName("Declaration", "Declaration")}
                />
              </div>
              {offerNameMaster === "PreOffer" && offerName === "PreOffer" && (
                <div className="col-md-12 text-end">
                  <button
                    type="button"
                    class="btn btn-dark"
                    onClick={handleOnReject}
                  >
                    Notify To Candidate
                  </button>
                </div>
              )}

              {offerNameMaster === "PostOffer" && offerName === "PostOffer" && (
                <div className="col-md-12 text-end">
                  <button
                    type="button"
                    class="btn btn-dark"
                    onClick={handleOnReject}
                  >
                    Notify To Candidate
                  </button>
                </div>
              )}

              {/* {offerNameMaster === "BVG" && (
                <div className="col-md-12 text-end">
                  <button
                    type="button"
                    class="btn btn-dark"
                  // onClick={handleOnReject}
                  >
                    Onboarding Employee
                  </button>
                </div>
              )} */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
