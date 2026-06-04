import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { getJobById } from "../../../../services/Requisition/RequisitionServices";
import PosSelection from "../PosSelection/PosSelection";
import JobDetails from "../JobDetails/JobDetails";
import OtherDetails from "../OtherDetails/OtherDetails";
import { Dialog } from "primereact/dialog";
import ApprovalModel from "../../../ApprovalModel";
import {
  setJobDetail,
  setOtherDetail,
  setPosDetail,
} from "../../../../features/Requisition/requisitionSlice";
import { useDispatch } from "react-redux";
import DOMPurify from "dompurify";
import { Toast } from "primereact/toast";
import Loader from "../../../Loader";
const initState = {
  requestTypeId: "",
  departmentId: "",
  requitionTitle: "",
  projectId: "",
  empTypeId: "",
  attachment: "",
  peNumber: "",
  jobShiftID:"",
  jobTitle: "",
  locationID: "",
  workEnvironmentID: "",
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

  requirements: "",
  responsibilities: "",
  attachement: "string",
  isPOReceived: true,
  isRFA: true,
  certification: "",
  qualification: "",
};
export default function PaginatorTemplateDemo({
  requisitions,
  onUpdate,
  onDelete,
  Posdata,
}) {
  const toast = useRef(null);
  const [visible, setVisible] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [approvalPopVisible, setApprovalPopVisible] = useState(false);
  const [jobId, setJobId] = useState({});
  const dispatch = useDispatch();
  let PosState = "";
  let JobState = "";
  let otherState = "";
  const allowedCharsRegex = /^[/,'".a-zA-Z0-9@&()+_-\s]+$/;
  const handleViewRequisition = (rowData) => {
    setShowLoader(true);
    getJobById(rowData.jdid, rowData.tempReqID).then((data) => {
      PosState = {
        requestType: { title: data.requestType, id: `${data.requestTypeId}` },
        department: { title: data.department, id: `${data.departmentID}` },
        requitionTitle: data.requitionTitle,
        peNumber: data.peNumber,
        project: { title: data.projectName, id: `${data.projectID}` },
        empType: { title: data.employeeType, id: `${data.empTypeID}` },
        attachment: data.attachment,
      };
      dispatch(setPosDetail(PosState));
      JobState = {
        jobTitle: data.jobTitle,
        locationID: { title: data.location, id: `${data.locationID}` },
        workEnvironmentID: {
          title: data.workEnvironment,
          id: `${data.workEnvironmentID}`,
        },
        jobShiftID: {
          title: data.shiftName,
          id: `${data.jobShiftID}`,
        },
        postions: data.postions,
        minExp: data.minExp,
        maxExp: data.maxExp,
        expUnit: { name: data.expUnit, code: `${data.expUnit}` },
        minDuration: data.minDuration,
        maxDuration: data.maxDuration,
        durationUnit: { name: data.durationUnit, code: `${data.durationUnit}` },
        designation: { title: data.designation, id: `${data.designationID}` },
        primarySkill:
          data.primarySkill && data.primarySkill.split(",").map((item) => item),
        secondarySkill:
          data.secondarySkill &&
          data.secondarySkill.split(",").map((item) => item),
      };
      dispatch(setJobDetail(JobState));

      otherState = {
        requirements: data.requirements,
        responsibilities: data.responsibilities,
        attachement: data.attachement,
        certification:
          data.certification &&
          data.certification.split(",").map((item) => item),
        qualification:
          data.qualification &&
          data.qualification.split(",").map((item) => item),
        isPOReceived: data.isPOReceived,
        isRFA: data.isRFA,
      };
      dispatch(setOtherDetail(otherState));
    });
    setJobId({ jobId: rowData.jdid, RqeId: rowData.tempReqID });
    setShowLoader(false);
    setVisible(true);
  };
  const handleDeleteJobByID = (rowData) => {
    setShowLoader(true);
    onDelete(rowData.jdid, rowData.tempReqID);
    setShowLoader(false);
  };
  const actionBodyTemplate = (rowData) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-pencil"
          onClick={() => handleViewRequisition(rowData)}
          size="small"
          rounded
          outlined
          className="me-2 actionBtn"
        />
        <Button
          icon="pi pi-trash"
          size="small"
          onClick={() => handleDeleteJobByID(rowData)}
          rounded
          outlined
          severity="danger actionBtn"
        />
      </React.Fragment>
    );
  };
  const headerElement = (
    <div className="inline-flex align-items-center justify-content-center gap-2">
      <span className="font-bold white-space-nowrap">Requisition Approval</span>
      <span
        class="ms-3 p-tag p-component p-tag-pending"
        data-pc-name="tag"
        data-pc-section="root"
        draggable="true"
      >
        <span class="p-tag-value" data-pc-section="value">
          Pending
        </span>
      </span>
    </div>
  );
  const handelEditData = () => {
    if (!Posdata.requestType) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Request Type is mandatory!",
        life: 3000,
      });
      return;
    } else initState.requestTypeId = Posdata.requestType.id;

    if (!Posdata.requitionTitle) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Requition Title is mandatory!",
        life: 3000,
      });
      return;
    } else if (Posdata.requitionTitle.trim().length < 3) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail:
          "Requisition Title length shouls be min. 3 char. and Max. 1000 char long!",
        life: 3000,
      });
      return;
    } else if (!allowedCharsRegex.test(Posdata.requitionTitle)) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Only (@&._-) special char. are allowed in Requisition Title!",
        life: 3000,
      });
      return;
    } else initState.requitionTitle = Posdata.requitionTitle;
    if (Posdata.project === "") {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Project is mandatory!",
        life: 3000,
      });
      return;
    } else initState.projectId = Posdata.project.id;
    if (Posdata.empType.title === "Partner")
    {
      if (Posdata.peNumber === "") {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "PE Number is mandatory!",
        life: 3000,
      });
      return;
    } else initState.peNumber = Posdata.peNumber;

    }
 


    if (!Posdata.empType) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Employee type is mandatory!",
        life: 3000,
      });
      return;
    } else initState.empTypeId = Posdata.empType.id;
    if (!Posdata.department) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Department is mandatory!",
        life: 3000,
      });
      return;
    } else initState.departmentId = Posdata.department.id;

    initState.attachment = Posdata.attachment;
    if (!Posdata.jobRequirements[0].workEnvironmentID.title) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Job Level is mandatory!",
        life: 3000,
      });
      return;
    } else
      initState.workEnvironmentID =
        Posdata.jobRequirements[0].workEnvironmentID.id;

    if (!Posdata.jobRequirements[0].jobTitle) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Job Title is mandatory!",
        life: 3000,
      });
      return;
    } else if (Posdata.jobRequirements[0].jobTitle.trim().length < 3) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail:
          "Job Title length shouls be min. 3 and Max. 1000 charactor long!",
        life: 3000,
      });
      return;
    } else if (!allowedCharsRegex.test(Posdata.jobRequirements[0].jobTitle)) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Only (@&._-()) special char. are allowed in Job Title!",
        life: 3000,
      });
      return;
    } else initState.jobTitle = Posdata.jobRequirements[0].jobTitle;

    if (!Posdata.jobRequirements[0].designation.title) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Designation is mandatory!",
        life: 3000,
      });
      return;
    } else initState.designation = Posdata.jobRequirements[0].designation.id;

    if (!Posdata.jobRequirements[0].locationID.title) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Location is mandatory!",
        life: 3000,
      });
      return;
    } else initState.locationID = Posdata.jobRequirements[0].locationID.id;
  if (!Posdata.jobRequirements[0].jobShiftID.title) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Job Shift is mandatory!",
        life: 3000,
      });
      return;
    } else initState.jobShiftID = Posdata.jobRequirements[0].jobShiftID.id;
    if (!Posdata.jobRequirements[0].primarySkill.length) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Primary Skill is mandatory!",
        life: 3000,
      });
      return;
    } else
      initState.primarySkill =
        Posdata.jobRequirements[0].primarySkill?.join(", ");

    if (!Posdata.jobRequirements[0].secondarySkill.length) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Secondary Skill is mandatory!",
        life: 3000,
      });
      return;
    } else
      initState.secondarySkill =
        Posdata.jobRequirements[0].secondarySkill?.join(", ");

    if (
      !Posdata.jobRequirements[0].minExp ||
      !Posdata.jobRequirements[0].maxExp ||
      !Posdata.jobRequirements[0].expUnit.name
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Experience fields is mandatory!",
        life: 3000,
      });
      return;
    }
    else if (Posdata.jobRequirements[0].minExp > Posdata.jobRequirements[0].maxExp)
    {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Max. Exprience should be grater than Min. Experience!",
        life: 3000,
      });
      return;
    } else {
      initState.minExp = Posdata.jobRequirements[0].minExp;
      initState.maxExp = Posdata.jobRequirements[0].maxExp;
      initState.expUnit = Posdata.jobRequirements[0].expUnit.code;
    }
    if (Posdata.empType.title === "Partner") {
       if (
      Posdata.jobRequirements[0].minDuration === "" ||
      Posdata.jobRequirements[0].maxDuration === "" ||
      !Posdata.jobRequirements[0].durationUnit.name
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Duration fields is mandatory!",
        life: 3000,
      });
      return;
    } else if (
      Posdata.jobRequirements[0].minDuration >
      Posdata.jobRequirements[0].maxDuration
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Max. Duration should be grater than Min. Duration",
        life: 3000,
      });
      return;
    } else {
      initState.minDuration = Posdata.jobRequirements[0].minDuration;
      initState.maxDuration = Posdata.jobRequirements[0].maxDuration;
      initState.durationUnit = Posdata.jobRequirements[0].durationUnit.code;
    }

    }
   
    if (
      Posdata.jobRequirements[0].postions === "" ||
      +Posdata.jobRequirements[0].postions <= 0
    ) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Position is mandatory!",
        life: 3000,
      });
      return;
    } else initState.postions = Posdata.jobRequirements[0].postions;

    if (!Posdata.jobRequirements[0].jd.qualification.length) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Qualification is mandatory!",
        life: 3000,
      });
      return;
    } else
      initState.qualification =
        Posdata.jobRequirements[0].jd.qualification?.join(", ");

    initState.certification =
      Posdata.jobRequirements[0].jd.certification &&
      Posdata.jobRequirements[0].jd.certification?.join(", ");

    const plainText = Posdata.jobRequirements[0].jd.responsibilities
      .replace(/<(.|\n)*?>/g, "")
      .trim();
    if (!plainText) {
      toast.current.show({
        severity: "error",
        summary: "Required Field",
        detail: "Responsibilities is mandatory!",
        life: 3000,
      });
      return;
    } else if (
      /<script.*?>.*?<\/script>/gi.test(
        Posdata.jobRequirements[0].jd.responsibilities
      ) ||
      /&lt;script.*?&gt.*?&lt;\/script&gt/gi.test(
        Posdata.jobRequirements[0].jd.responsibilities
      )
    ) {
      toast.current.show({
        severity: "error",
        summary: "Confirmed",
        detail:
          "Potentially harmful content detected in Responsibilities field! It will be removed.!",
        life: 3000,
      });
      const sanitizedValue = DOMPurify.sanitize(
        Posdata.jobRequirements[0].jd.responsibilities
      );
      initState.responsibilities = sanitizedValue;
    } else
      initState.responsibilities =
        Posdata.jobRequirements[0].jd.responsibilities;

    const requirementText = Posdata.jobRequirements[0].jd.requirements.trim();
    if (
      /<script.*?>.*?<\/script>/gi.test(requirementText) ||
      /&lt;script.*?&gt.*?&lt;\/script&gt/gi.test(requirementText)
    ) {
      toast.current.show({
        severity: "error",
        summary: "Confirmed",
        detail:
          "Potentially harmful content detected in Requirement field! It will be removed.!",
        life: 3000,
      });
      const sanitizedValue = DOMPurify.sanitize(requirementText);
      initState.requirements = sanitizedValue;
    } else initState.requirements = Posdata.jobRequirements[0].jd.requirements;
    initState.attachement = Posdata.jobRequirements[0].jd.attachement;
    initState.isPOReceived = Posdata.jobRequirements[0].jd.isPOReceived;
    initState.isRFA = Posdata.jobRequirements[0].jd.isRFA;

    onUpdate(initState, jobId);
    setVisible(false);
  };
  const footerContent = (
    <div>
      <Button
        label="Cancel"
        icon="pi pi-times"
        onClick={() => setVisible(false)}
        outlined
      />
      <Button
        label="Update"
        icon="pi pi-check"
        onClick={() => handelEditData()}
      />
    </div>
  );
  const handelApprovalPopup = () => {
    //onSubmit();
    setApprovalPopVisible(true);
  };
  const ApprovalHeaderElement = (
    <div className="inline-flex align-items-center justify-content-center gap-2">
      <span className="font-bold white-space-nowrap">Raise Approval</span>
      <span
        class="ms-3 p-tag p-component p-tag-pending"
        data-pc-name="tag"
        data-pc-section="root"
        draggable="true"
      ></span>
    </div>
  );
  return (
    <React.Fragment>
      {showLoader && <Loader />}
      <Toast ref={toast} />
      <div className="">
        <DataTable
          value={requisitions}
          paginator
          rows={15}
          rowsPerPageOptions={[5, 10, 25, 50]}
          paginatorTemplate=" FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
          currentPageReportTemplate="{first} to {last} of {totalRecords}"
          emptyMessage="No record found"
        >
          <Column field="requitionTitle" header="Requisition Title"></Column>
          <Column field="projectName" header="Project Name"></Column>
          <Column field="department" header="Department"></Column>
          <Column field="jobTitle" header="Job Title"></Column>
          <Column field="designation" header="Designation"></Column>
          <Column field="primarySkill" header="Primary Skill"></Column>
          <Column field="experience" header="Experience"></Column>
          <Column
            body={actionBodyTemplate}
            header="Action"
            exportable={false}
          ></Column>
        </DataTable>
        {requisitions.length > 0 && (
          <div className="d-flex p-3 justify-content-end">
            {/* <Button label="Cancel" className="me-2" size="small" outlined severity="secondary" /> */}
            <Button
              label="Submit"
              size="small"
              severity="secondary"
              onClick={handelApprovalPopup}
            />
          </div>
        )}

        {/* Modal Popup  */}
        <div className="card flex justify-content-center">
          <Dialog
            visible={visible}
            modal
            header={headerElement}
            footer={footerContent}
            maximizable
            style={{ width: "80vw" }}
            onHide={() => {
              if (!visible) return;
              setVisible(false);
            }}
          >
            <div>
              <PosSelection data={PosState} isEdit={false} isButton={false} />
              <JobDetails data={JobState} isEdit={false} isButton={false} />
              <OtherDetails data={otherState} isEdit={false} isButton={false} />
            </div>
          </Dialog>
        </div>

        {/* Approval Modal Popup  */}
        <div className="card flex justify-content-center">
          <Dialog
            visible={approvalPopVisible}
            modal
            header={ApprovalHeaderElement}
            maximizable
            style={{ width: "80vw" }}
            onHide={() => {
              if (!approvalPopVisible) return;
              setApprovalPopVisible(false);
            }}
          >
            <div>
              <ApprovalModel
                sendDatatoParent={() => {
                  requisitions = [];
                  setApprovalPopVisible(false);
                }}
              />
            </div>
          </Dialog>
        </div>
      </div>
    </React.Fragment>
  );
}
