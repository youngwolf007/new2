import React, { useEffect, useState } from "react";
import ProfileCard from "./ProfileCard";
import FamilyDetails from "./FamilyDetails";
import OtherDetails from "./OtherDetails";
import { Toast } from "primereact/toast";
import Documents from "./Documents";
import { TabView, TabPanel } from "primereact/tabview";
import "./css/emp-deatils.css";
import EmpHeader from "./EmpEducation/EmpHeader";
import PassportDetails from "./Passport/PassportDetails";
import EducationModal from "./EmpEducation/EducationModal";
import WorkExpModal from "./WrokExp/WorkExpModal";
import DeclarationCard from "./DeclarationCard";
import Section from "../../../PIForm/Section";
import {
  getFileByCandidateID,
  VerifyForm,
  GetAllBgvConfigurationFormName,
  GetAllBvpReportDetailsByCandidateId
} from "../../../../services/piForm/piFormService";
import {
  GetCandidateByID,
  FinalyRejectedByHr,
} from "../../../../services/HR/CandidateService";
import VariablePay from "./Variable/VariablePay";
import StocksData from "./Stock/StocksData";
import SalaryProof from "./SalaryProof/SalaryProof";
import { confirmDialog } from "primereact/confirmdialog";
import { set } from "../../../../utils/tokenUtils";
import BvgReport from "./VendorBvg/BvgReport";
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
  const [configurationData, setConfigurationData] = useState([]);
  const [refreshRemarks, setRefreshRemarks] = useState(false);
  const [offerNameMaster, setOfferNameMaster] = useState("");
  const [offerName, setOfferName] = useState("");
  const [isPostDisable, setIsPostDisable] = useState(false);
  const [reportHistoryData, setReportHistoryData] = useState([]);
  const [refreshReportData, setRefreshReportData] = useState(false);
  const handleRefresh = () => {
    setRefreshRemarks((prev) => !prev); // toggle to trigger reload
  };
  const handleRefreshBgvReport = () => {
    setRefreshReportData((prev) => !prev); // toggle to trigger reload
  }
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
        }
        const dataAll = await onFetchFormData(OfferTypeName);
        setFormData(dataAll);
        setOfferName(OfferTypeName);

        if (docType === 1) {
          setOfferNameMaster("PreOffer");
          setIsPostDisable(true);
        } else {
          setOfferNameMaster("PostOffer");
          setIsPostDisable(false);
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
  }, [activeIndex, refreshReportData]);

  const formNames = formData?.flatMap((section) =>
    section.subForms?.map((f) => f.formName)
  );

  useEffect(() => {
    const fetchingconfig = async () => {
      const data = await GetAllBgvConfigurationFormName(selectedCandidate);
      setConfigurationData(data.result || []);
    }
    fetchingconfig();
  }, []);
  const hasform = (name) => configurationData?.some(f => f.formName === name)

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
  return (
    <div className="employee-all-details">
      <Toast ref={toast} position="top-right" />
      <EmpHeader onCandidateBack={onCandidateBack} formData={formData} configurationData={configurationData} />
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
          <div className="capsule-tab-wrapper">

            <div className="row g-2">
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
                </div>
              )}

              <div className="col-md-12">
                <BvgReport reportHistoryData={reportHistoryData} selectedCandidate={selectedCandidate} toast={toast} handleRefreshBgvReport={handleRefreshBgvReport} BVGReportStatus={canData?.status} />
              </div>

              {hasform("EducationDetails") && (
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

              {(hasform("PanDetails") ||
                hasform("AdharDetails")) && (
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
                </div>
              )}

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
                </div>
              )}

              {hasform("EmploymentDetails") && (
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
                </div>
              )}

              {hasform("VariablePayDetails") && (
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
