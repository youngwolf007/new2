import React, { useEffect, useRef } from "react";
import { Stepper } from "primereact/stepper";
import { StepperPanel } from "primereact/stepperpanel";
import PaginatorTemplateDemo from "./DataTable/PaginatorTemplateDemo";
import PosSelection from "./PosSelection/PosSelection";
import JobDetails from "./JobDetails/JobDetails";
import OtherDetails from "./OtherDetails/OtherDetails";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import {
  SaveTempRequisition,
  UpdateTempRequisition,
  deleteJobById,
  getTempRequisitionData,
  moveTempRequisition,
} from "../../../services/Requisition/RequisitionServices";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import {
  setJobDetail,
  setOtherDetail,
  setPosDetail,
} from "../../../features/Requisition/requisitionSlice";
import Loader from "../../Loader";
const PosState = {
  requestType: "",
  department: "",
  requitionTitle: "",
  project: "",
  empType: "",
  peNumber: "",
};
const OtherState = {
  requirements: "",
  responsibilities: "",
  attachement: "",
  isPOReceived: true,
  isRFA: true,
  certification: "",
  qualification: "",
};
const JobState = {
  jobTitle: "",
  locationID: "",
  workEnvironmentID: "",
  jobShiftID: "",
  postions: "",
  minExp: "",
  maxExp: "",
  expUnit: "",
  minDuration: "",
  maxDuration: "",
  durationUnit: "",
  designation: "",
  primarySkill: "",
  secondarySkill: "",
};

const allowedCharsRegex = /^[/,'".a-zA-Z0-9@#&()+_-\s]+$/;

const Requisition = () => {
  const toast = useRef(null);
  const [requisitions, setRequisitions] = useState([]);
  const [showLoader, setShowLoader] = useState(false);
  const stepperRef = useRef(null);
  const Posdata = useSelector((state) => state.requisition);
  const dispatch = useDispatch();
  const [isReferesh, setIsReferesh] = useState(false);
  useEffect(() => {
    setShowLoader(true);
    getTempRequisitionData().then((data) => setRequisitions(data));
    setShowLoader(false);
    setIsReferesh(false);
  }, [isReferesh]);

  const handelAdd = async (Posdata, otherData) => {
    setShowLoader(true);

    const data = await getTempRequisitionData();

    const isExists = data.some(
      (item) =>
        item.requitionTitle === Posdata.requitionTitle &&
        item.peNumber === Posdata.peNumber &&
        item.projectName === Posdata.project.title &&
        item.department === Posdata.department.title &&
        item.jobTitle === Posdata.jobRequirements[0].jobTitle &&
        item.designation === Posdata.jobRequirements[0].designation.title,
    );
    if (isExists) {
      toast.current.show({
        severity: "info",
        summary: "Confirmed",
        detail: "That entry has already been used. Duplicate are not allowed !",
        life: 3000,
      });
      setShowLoader(false);
    } else {
      const result = await SaveTempRequisition(Posdata, otherData);
      if (result && result.isSuccess) {
        setTimeout(() => {
          toast.current.show({
            severity: "success",
            summary: "Confirmed",
            detail: "Requisition added successfully!",
            life: 3000,
          });
        }, 300);
      } else if (result && !result.isSuccess) {
        setTimeout(() => {
          toast.current.show({
            severity: "error",
            summary: "Error Message",
            detail: result.errorMessages,
            life: 3000,
          });
        }, 300);

      } else {
        setTimeout(() => {
          toast.current.show({
            severity: "error",
            summary: "Warning",
            detail: "something went wrong.please try again later!",
            life: 3000,
          });
        }, 300);
      }

      setShowLoader(false);
      setIsReferesh(true);
    }
  };
  const handelUpdate = async (initState, jobId) => {
    const patch = {
      maxDuration: initState.empTypeId == 1 ? "1" : initState?.maxDuration,
      minDuration: initState.empTypeId == 1 ? "1" : initState?.minDuration,
      durationUnit: initState.empTypeId == 1 ? "Year" : initState?.durationUnit,
      peNumber: initState.empTypeId == 1 ? "PE-TEST001" : initState?.peNumber
    }
    initState.maxDuration = patch.maxDuration
    initState.minDuration = patch.minDuration
    initState.durationUnit = patch.durationUnit
    initState.peNumber = patch.peNumber
    setShowLoader(true);

    const result = await UpdateTempRequisition(initState, jobId);
    if (result.isSuccess) {
      dispatch(setPosDetail(PosState));
      dispatch(setJobDetail(JobState));
      dispatch(setOtherDetail(OtherState));
      toast.current.show({
        severity: "success",
        summary: "Confirmed",
        detail: "Requisition updated successfully!",
        life: 3000,
      });

      //getTempRequisitionData().then((data) => setRequisitions(data));
      setShowLoader(false);
      setIsReferesh(true);
    } else {
      toast.current.show({
        severity: "info",
        summary: "info",
        detail: result.errorMessages,
        life: 3000,
      });
      setShowLoader(false);
    }
  };

  const handelDelete = async (jdid, tempReqID) => {
    const accept = async () => {
      setShowLoader(true);
      await deleteJobById(jdid, tempReqID);
      //getTempRequisitionData().then((data) => setRequisitions(data));
      setTimeout(() => {
        toast.current.show({
          severity: "info",
          summary: "Confirmed",
          detail: "Requisition deleted successfully!",
          life: 3000,
        });
      }, 300);
      setShowLoader(false);
      setIsReferesh(true);
    };
    confirmDialog({
      message: "Do you want to delete this requisition?",
      header: "Delete Confirmation",
      icon: "pi pi-info-circle",
      defaultFocus: "reject",
      acceptClassName: "p-button-danger",
      accept,
    });
  };

  const handelSubmit = async () => {
    setShowLoader(true);
    await moveTempRequisition();
    toast.current.show({
      severity: "success",
      summary: "Confirmed",
      detail: "Requisition moved successfully!",
      life: 3000,
    });
    //getTempRequisitionData().then((data) => setRequisitions(data));

    setShowLoader(false);
    setIsReferesh(true);
  };
  return (
    <React.Fragment key={isReferesh}>
      {showLoader && <Loader />}
      <Toast ref={toast} />
      <ConfirmDialog />
      <div className="flex justify-content-center">
        <Stepper ref={stepperRef} headerPosition="bottom" linear={true}>
          <StepperPanel header="Positions Selection">
            <PosSelection
              refPos={stepperRef}
              allowedCharsRegex={allowedCharsRegex}
            />
          </StepperPanel>
          <StepperPanel header="Job Details">
            <JobDetails
              refPos={stepperRef}
              allowedCharsRegex={allowedCharsRegex}
            />
          </StepperPanel>
          <StepperPanel header="Other Details">
            <OtherDetails
              refPos={stepperRef}
              allowedCharsRegex={allowedCharsRegex}
              onAdd={handelAdd}
            />
          </StepperPanel>
        </Stepper>
        <PaginatorTemplateDemo
          requisitions={requisitions}
          onUpdate={handelUpdate}
          onDelete={handelDelete}
          onSubmit={handelSubmit}
          Posdata={Posdata}
        />
      </div>
    </React.Fragment>
  );
};

export default Requisition;
