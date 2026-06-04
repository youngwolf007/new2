import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { RadioButton } from "primereact/radiobutton";
import React, { useEffect, useRef, useState } from "react";
import { getPredefineApprovalDetail } from "../services/Requisition/RequisitionServices";
import {
  SendReqApproval,
  searchUserfromKnox,
} from "../services/common/commonService";
import { Dialog } from "primereact/dialog";
import { Link, useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";
import Loader from "./Loader";
import {
  setJobDetail,
  setOtherDetail,
  setPosDetail,
} from "../features/Requisition/requisitionSlice";
import { useDispatch } from "react-redux";
const PosState = {
  requestType: "",
  department: "",
  requitionTitle: "",
  project: "",
  empType: "",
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
const ApprovalModel = ({ sendDatatoParent, tempReqId }) => {
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const toast = useRef(null);
  const searchUserRef = useRef();
  const UserCommentsRef = useRef();
  const [serchResult, setSearchResult] = useState([]);
  const [approvalPopVisible, setApprovalPopVisible] = useState(false);
  const [approval, setApproval] = useState([]);
  const [showLoader, setShowLoader] = useState(false);
  const dispatch = useDispatch();
  const columns = [
    { name: "Approval", key: "1" },
    { name: "Consent", key: "2" },
    { name: "Notification", key: "3" },
  ];
  const [ApproverType, setApproverType] = useState(columns[0]);
  useEffect(() => {
    getPredefineApprovalDetail(tempReqId).then((data) => {
      setApproval(data);
    });
  }, [tempReqId]);
  const actionBodyTemplate = (rowData) => {
    return (
      <React.Fragment>
        {rowData.selectType === 1 ? (
          <Button
            icon="pi pi-trash"
            size="small"
            onClick={() => handleDeleteUser(rowData)}
            rounded
            outlined
            severity="danger actionBtn"
          />
        ) : undefined}
      </React.Fragment>
    );
  };
  const handleDeleteUser = (rowData) => {
    setApproval((prev) =>
      prev
        .filter((user) => user.userKnoxId !== rowData.userKnoxId)
        .map((item) =>
          item.approvalLevel > rowData.approvalLevel
            ? { ...item, approvalLevel: item.approvalLevel - 1 }
            : item
        )
    );
  };
  const actionBodySearchTemplate = (rowData) => {
    return (
      <>
        <Link to="#" onClick={() => handelSelectSerchEmp(rowData)}>
          {rowData.userName}
        </Link>
      </>
    );
  };
  const handelSelectSerchEmp = (user) => {
    const userdetail = {
      matrixId: 0,
      compId: 1,
      departmentId: 1,
      empTypeId: 1,
      empType: "Regular",
      actionType: ApproverType.key,
      actionName: ApproverType.name,
      approvalLevel: approval.length,
      userKnoxId: user.mySingleId,
      fullName: user.userName,
      userEmail: user.emailId,
      selectType: 1,
    };

    const exists = approval.some(
      (oldUser) => oldUser.userKnoxId === userdetail.userKnoxId
    );
    if (!exists) {
      setApproval((prev) => [...prev, userdetail]); // Add user if not exists
    } else {
      toast.current?.show({ severity: 'error', summary: 'User already exists!!' });
    }
    setApprovalPopVisible(false);
  };
  const handelSearchUser = async (e) => {
    setShowLoader(true);
    e.preventDefault();
    const resp = await searchUserfromKnox(searchUserRef.current.value);
    searchUserRef.current.value = "";
    setSearchResult(resp.result);
    setApprovalPopVisible(true);
    setShowLoader(false);
  };
  const ApprovalHeaderElement = (
    <div className="inline-flex align-items-center justify-content-center gap-2">
      <span className="font-bold white-space-nowrap">Search Result</span>
    </div>
  );
  const ApprovalFooterContent = (
    <div>
      <Button
        label="OK"
        icon="pi pi-check"
        onClick={() => setApprovalPopVisible(false)}
      />
    </div>
  );

  const closeParentApprovalPopup = () => {
    sendDatatoParent();
  };

  const handelRaiseApproval = async (e) => {
    e.preventDefault();
    setShowLoader(true);
    const hasApprover = approval.some((item) => item.actionType == 1);

    if (hasApprover) {
      const resp = await SendReqApproval(
        approval,
        UserCommentsRef.current.value
      );
      if (resp) {
        setShowLoader(false);
        toast.current.show({
          severity: "success",
          summary: "Confirmed",
          detail: "Approval raised successfully!",
          life: 3000,
        });
        dispatch(setPosDetail(PosState));
        dispatch(setJobDetail(JobState));
        dispatch(setOtherDetail(OtherState));
        setTimeout(() => {
          navigate("/");
        }, 2000);
      }
    } else {
      setShowLoader(false);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Please select atleast one approver!",
        life: 3000,
      });
    }
  };
  const handelRowSelect = (rowData) => {
    if (rowData.value.actionType === 0) {
      toast.current.show({
        severity: "info",
        summary: "Info",
        detail: "Can not change Approval type of drafter!",
        life: 3000,
      });
      return;
    } else if (rowData.value.selectType === 0)
      if (+rowData.value.actionType !== +ApproverType.key) {
        toast.current.show({
          severity: "info",
          summary: "Info",
          detail: "Can not change Approval type of predefine users!",
          life: 3000,
        });
        return;
      }
    setApproval((prev) =>
      prev.map((item) =>
        item.userKnoxId === rowData.value.userKnoxId
          ? {
            ...item,
            actionName: ApproverType.name,
            actionType: ApproverType.key,
          }
          : item
      )
    );
  };
  const handelRowReorder = (rowData) => {
    const newData = [...approval];
    if (
      newData[rowData.dragIndex].approvalLevel === 0 ||
      newData[rowData.dropIndex].approvalLevel === 0
    ) {
      toast.current.show({
        severity: "info",
        summary: "Info",
        detail: "Drafter position can not be changed!",
        life: 3000,
      });
      return;
    }
    newData[rowData.dropIndex].approvalLevel = rowData.dragIndex;
    newData[rowData.dragIndex].approvalLevel = rowData.dropIndex;
    newData.sort((a, b) => a.approvalLevel - b.approvalLevel);
    setApproval(newData);
  };
  const handelKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      buttonRef.current.click();
    }
  };
  const isIcon = (rowData, { rowIndex }) => {
    return rowIndex !== 0 ? <i className="pi pi-bars"></i> : null;
  };
  return (
    <>
      {showLoader && <Loader />}
      <Toast ref={toast} />
      <div className="row h-100">
        <div className="col-sm col-xl">
          <div className="card border-0 h-100  user-profile">
            <div className="card-body">
              <div className="row align-items-end gx-2 gy-3">
                {columns.map((category) => {
                  return (
                    <div key={category.key} className="col-auto">
                      <RadioButton
                        inputId={category.key}
                        name="ApprovalType"
                        value={category}
                        onChange={(e) => setApproverType(e.value)}
                        checked={ApproverType.key === category.key}
                      />
                      <label htmlFor={category.key} className="ms-2">
                        {category.name}
                      </label>
                    </div>
                  );
                })}
              </div>
              <div className="row align-items-end gx-2 gy-3 mt-2">
                <div className="col-md-12 d-flex flex-column">
                  <label className="form-label">Recipients</label>
                  <div className="p-inputgroup flex-1">
                    <InputText
                      required
                      smalls
                      name="Recipients"
                      type="text"
                      ref={searchUserRef}
                      onKeyDown={handelKeyDown}
                    />
                    <Button
                      icon="pi pi-user"
                      onClick={handelSearchUser}
                      size="small"
                      rounded
                      outlined
                      className="me-2"
                      ref={buttonRef}
                    />
                  </div>
                </div>
              </div>
              <div className="row align-items-end gx-2 gy-3 mt-2">
                <div className="col-md-12 d-flex flex-column">
                  <label className="form-label">Comment</label>
                  <InputTextarea
                    required
                    name="Comment"
                    autoResize
                    rows={3}
                    cols={30}
                    ref={UserCommentsRef}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <DataTable
          value={approval}
          paginator
          rows={15}
          rowsPerPageOptions={[5, 10, 25, 50]}
          paginatorTemplate=" FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
          currentPageReportTemplate="{first} to {last} of {totalRecords}"
          selectionMode="single"
          onSelectionChange={handelRowSelect}
          reorderableRows
          onRowReorder={handelRowReorder}
          emptyMessage="No record found"
        >
          {/* {columns.map((col, i) => {
                    col.field==='actionType'?
                    <Column key={i} field={col.field} header="User Name"></Column>
                })} */}

          <Column field="fullName" header="Full Name"></Column>
          <Column field="userKnoxId" header="Knox Id"></Column>
          <Column field="userEmail" header="Email"></Column>
          <Column field="approvalLevel" header="Approval Level"></Column>
          <Column field="actionName" header="Approval Type"></Column>
          <Column
            body={actionBodyTemplate}
            header="Action"
            exportable={false}
          ></Column>
          <Column body={isIcon}></Column>
        </DataTable>
      </div>
      <div>
        <Button
          label="Raise"
          icon="pi pi-check"
          onClick={handelRaiseApproval}
        />
        <Button
          label="Cancel"
          icon="pi pi-check"
          className="mx-2"
          onClick={closeParentApprovalPopup}
        />
      </div>

      <div className="card flex justify-content-center">
        <Dialog
          visible={approvalPopVisible}
          modal
          header={ApprovalHeaderElement}
          footer={ApprovalFooterContent}
          maximizable
          style={{ width: "80vw" }}
          onHide={() => {
            if (!approvalPopVisible) return;
            setApprovalPopVisible(false);
          }}
        >
          <div>
            <DataTable
              value={serchResult}
              paginator
              rows={10}
              rowsPerPageOptions={[5, 10, 25, 50]}
              paginatorTemplate=" FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
              currentPageReportTemplate="{first} to {last} of {totalRecords}"
              emptyMessage="No record found"
            >
              <Column
                body={actionBodySearchTemplate}
                header="User Name"
              ></Column>
              <Column field="mySingleId" header="mySingle Id"></Column>
              <Column field="emailId" header="Email Id"></Column>
              <Column field="department" header="Department"></Column>
            </DataTable>
          </div>
        </Dialog>
      </div>
    </>
  );
};

export default ApprovalModel;
