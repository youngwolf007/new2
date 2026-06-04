import React, { useState, useRef, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { setToInitialState } from "../../../../features/CandidateAnalysis/candidateAnalysisSlice";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { Toast } from "primereact/toast";
import { MeterGroup } from "primereact/metergroup";
import { Divider } from "primereact/divider";
import { Knob } from "primereact/knob";
import { DownloadResume } from "../../../../services/profile/profileServices";
import { setBestSuitableValue } from "../../../../features/CandidateAnalysis/candidateAnalysisSlice";
import { useDispatch, useSelector } from "react-redux";
import { Slider } from "primereact/slider";
import { InputText } from "primereact/inputtext";
import HighlightedQualifications from "./HighlightedQualifications";
import { useNavigate } from "react-router-dom";
import { ProgressSpinner } from "primereact/progressspinner";
import { SaveScoreFilter } from "../../../../services/candidate/candidateService";
import { InputNumber } from "primereact/inputnumber";
import { confirmDialog } from "primereact/confirmdialog";

export default function ExpandableRowGroupDemoProfile({
  profiles,
  setProfiles,
  onReevaluate,
  inAnalyingQueue,
  initialScoreFilter,
  onSaveFilter,
}) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    totalCandidates,
    inProgress,
    completed,
    failed,
    bestSuitable,
    totalAnalysisDB,
  } = useSelector((state) => state.candidateAnalysis);

  const [expandedRows, setExpandedRows] = useState(null);
  const [scoreFilter, setScoreFilter] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [applicationCode, setApplicationCode] = useState("");

  const toast = useRef(null);
  useEffect(() => {
    if (!!initialScoreFilter && scoreFilter !== initialScoreFilter)
      setScoreFilter(initialScoreFilter);
  }, [initialScoreFilter]);
  useEffect(() => {
    const handelScoreFilter = () => {
      let count = 0;
      profiles.forEach((item) => {
        if (item.profileAIEvaluation?.overallScore >= scoreFilter) count++;
      });

      dispatch(setBestSuitableValue(count));
    };

    handelScoreFilter();
  }, [scoreFilter]);
  const setFilter= (e)=>{
    const num = e.target.value;
    if(num>=0 && num<=10){
      setScoreFilter(num);
    }
    else{
      toast.current.show({
        severity: "error",
        summary: "Invalid Input",
        life: 2000,
      });
    }
  };
  const handleSave = async () => {
    const accept = async () => {
      await onSaveFilter(scoreFilter);
    };
    confirmDialog({
      message: "Are you sure you want to save this score filter?",
      header: "Confirmation",
      icon: "pi pi-exclamation-triangle",
      defaultFocus: "accept",
      accept,
    });
  };
  // eslint-disable-line react-hooks/exhaustive-deps
  const start = ({ totalPercent }) => {
    return (
      <div className="d-flex relative justify-content-around w-100 pb-2 pt-3">
        <span
          className={"startZero " + (totalPercent <= 10 ? "d-none" : "d-block")}
        >
          0
        </span>
        <span
          style={{
            left: totalPercent + "%",
            transform: `translateX(-${totalPercent}%)`,
          }}
          className="position-absolute text-end pointerText"
        >
          <span className="percentageTag"> {totalPercent / 10}</span>
        </span>
      </div>
    );
  };
  const overAll = (rowData) => {
    const value =
      rowData.profileAIEvaluation === null ||
      rowData.applicationCode === applicationCode
        ? 0
        : rowData.profileAIEvaluation?.overallScore * 10;
    return (
      <MeterGroup
        labelPosition="start"
        values={[{ value }]}
        start={start}
        className="meterList"
      />
    );
  };
  const allowExpansion = (rowData) => {
    return rowData.profileAIEvaluation !== null;
  };

  const redirectToProfileMaster = (filter) => {
    dispatch(setToInitialState());
    navigate(`/profile?${filter.toString()}`);
  };
  const profileNameTemplate = (data) => {
    return (
      <Button
        label={data.profileAIEvaluation?.name}
        style={{ cursor: "pointer" }}
        onClick={(e) =>
          redirectToProfileMaster(
            new URLSearchParams({
              applicationCode: data?.applicationCode,
            })
          )
        }
        outlined
        rounded
        text
        tooltip="click to see"
        tooltipOptions={{ position: "top" }}
      ></Button>
    );
  };

  const rowExpansionTemplate = (data) => {
    return (
      <>
        {isLoading && data?.applicationCode === applicationCode ? (
          <div className="row OtherDetails pb-4">
            <div className="spinner-container d-flex justify-content-center align-items-center vh-10">
              <ProgressSpinner />
            </div>
          </div>
        ) : (
          <div className="row OtherDetails pb-4">
            <div className="col-sm-6">
              <div className="card mb-3 border-0">
                <div className="headerCard py-2 rounded-3">
                  <div className="d-flex justify-content-between">
                    <div className="col-sm-8">
                      <p className="name">{profileNameTemplate(data)}</p>
                      <p className="smallData">
                        <i className="pi pi-at"></i>
                        {data.profileAIEvaluation?.email}
                      </p>
                      <p className="smallData">
                        <i className="pi pi-whatsapp"></i>
                        {data.profileAIEvaluation?.contactNumber}
                      </p>
                    </div>
                    <div className="col-sm-4 text-center">
                      <Knob
                        value={data.profileAIEvaluation?.overallScore * 10}
                        strokeWidth={9}
                        valueColor="#75BE2A"
                        valueTemplate={"{value}%"}
                      />
                      <small>Profile Match</small>
                    </div>
                  </div>
                </div>
              </div>
              <h5 className="fs-6">Education Qualification</h5>
              <p className="m-0 text-wrap">
                <HighlightedQualifications
                  qualifications={data.profileAIEvaluation?.qualifications}
                />
              </p>
              <Divider type="dashed" />
              <h5 className="fs-6">Experience</h5>
              <p className="m-0 text-wrap">
                {data.profileAIEvaluation?.relevantExperience}
              </p>
              <Divider type="dashed" />
              <h5 className="fs-6">Key Skills</h5>
              <p className="m-0 text-wrap">
                {data.profileAIEvaluation?.relevantSkills}
              </p>
            </div>
            <div className="col-sm-6">
              <h5 className="m-0">
                <strong>Scoring Reason</strong>
              </h5>
              <p className="m-0 text-wrap summaryTxt">
                {data.profileAIEvaluation?.result}
              </p>
            </div>
          </div>
        )}
      </>
    );
  };
  const downloadBtn = (rowData) => {
    return (
      <Button
        icon="pi pi-download"
        className="downloadBtn"
        onClick={() => handleDownload(rowData?.resume)}
        tooltip="download resume"
        tooltipOptions={{ position: "top" }}
      />
    );
  };
  const reevaluateBtn = (rowData) => {
    return (
      <Button
        icon="pi pi-refresh"
        className="downloadBtn"
        onClick={() => handleReevaluate(rowData)}
        tooltip="re analyze profile"
        tooltipOptions={{ position: "top" }}
        disabled={inAnalyingQueue || isLoading}
      />
    );
  };
  const handleReevaluate = async (profile) => {
    if (!profile || !profile.applicationCode) return;
    setApplicationCode(profile.applicationCode);
    setIsLoading(true);
    const updatedProfile = await onReevaluate(profile);

    if (updatedProfile.evaluationStatus === "failed") {
      toast.current.show({
        severity: "error",
        summary: "Failed to re-evaluate!",
        life: 2000,
      });
      setIsLoading(false);
      setApplicationCode("");
      return;
    } else if (updatedProfile.evaluationStatus === "evaluated") {
      toast.current.show({
        severity: "success",
        summary: "profile re-evaluated !",
        life: 2000,
      });
    }
    //updatedProfile
    setProfiles((prevProfiles) => {
      const newProfiles = prevProfiles.map((obj) =>
        obj.applicationCode === updatedProfile.applicationCode
          ? updatedProfile
          : obj
      );
      return newProfiles.sort((a, b) => {
        if (a.profileAIEvaluation === null) return 1;
        if (b.profileAIEvaluation === null) return -1;

        return (
          b.profileAIEvaluation.overallScore -
          a.profileAIEvaluation.overallScore
        );
      });
    });
    setIsLoading(false);
    setApplicationCode("");
  };
  const handleDownload = async (filename) => {
    const result = await DownloadResume(filename);

    if (result == null) {
      toast.current.show({
        severity: "error",
        summary: "File not available!",
        life: 2000,
      });
      return null;
    }

    const url = window.URL.createObjectURL(result.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename; //result.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <Toast ref={toast} position="top-right" />
      <div className="card mb-3 border-0">
        <div className="headerCard">
          <div className="row">
            <div className="col-sm-9 headerCardData">
              <div className="d-flex justify-content-between">
                <div className="d-flex justify-content-start flex-column">
                  <h5>{totalCandidates}</h5>
                  <p>Total Candidates</p>
                </div>
                <Divider layout="vertical" />
                <div className="d-flex justify-content-start flex-column">
                  <h5>{inProgress}</h5>
                  <p>In Progress</p>
                </div>
                <Divider layout="vertical" />
                <div className="d-flex justify-content-start flex-column">
                  <h5 className="completed">{completed + totalAnalysisDB}</h5>
                  <p>Completed</p>
                </div>
                <Divider layout="vertical" />
                <div className="d-flex justify-content-start flex-column">
                  <h5 className="falied">{failed}</h5>
                  <p>Failed</p>
                </div>
                <Divider layout="vertical" />
                <div className="d-flex justify-content-start flex-column">
                  <h5 className="suitable">
                    {bestSuitable}
                    <span
                    >
                      {scoreFilter}
                    </span>
                  </h5>
                  <p>Best Suitable</p>
                </div>
                <Divider layout="vertical" />
              </div>
            </div>
            <div className="col-sm-3 ">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="m-0"> Overall Score</h5>
                <InputText
                  value={scoreFilter}
                  onChange={(e)=>setFilter(e)}
                  className="overallCLr"
                  type="Number"
                  min={0}
                  max={10}
                  disabled={inAnalyingQueue}
                />
              </div>
              <Slider
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.value)}
                className="my-2 mx-1"
                min={0}
                max={10}
                disabled={inAnalyingQueue}
              />
              <div className="d-flex justify-content-between">
                <h5 className="m-0"> 0</h5>
                <h5 className="m-0"> 10</h5>
              </div>
              <Button
                className="mx-1"
                label="Save"
                size="small"
                outlined
                severity="secondary"
                onClick={handleSave}
                disabled={inAnalyingQueue}
              />
            </div>
          </div>
        </div>
      </div>
      <DataTable
        value={profiles}
        resizableColumns
        expandedRows={expandedRows}
        onRowToggle={(e) => setExpandedRows(e.data)}
        rowExpansionTemplate={rowExpansionTemplate}
        collapsedRowIcon="pi pi-angle-down"
        expandedRowIcon="pi pi-angle-up"
        dataKey="applicationCode"
        className="p-datatable profileTbl"
        scrollable
        scrollHeight="100vh"
        emptyMessage="No record found"
      >
        <Column field="fullName" header="Name" frozen />
        <Column
          field="skills"
          header="Skills"
          body={(rowData) => (
            <Tag
              value={
                rowData.evaluationStatus === "pending" ||
                rowData.applicationCode === applicationCode ? (
                  <i
                    className="pi pi-spin pi-spinner"
                    style={{ fontSize: "1rem" }}
                  ></i>
                ) : rowData.evaluationStatus === "failed" ? (
                  "-"
                ) : (
                  rowData.profileAIEvaluation?.skillsScore
                )
              }
              className="fitContent text-dark"
              severity={
                rowData.evaluationStatus === ("failed" || "pending")
                  ? "noAction"
                  : rowData.profileAIEvaluation?.overallScore >= scoreFilter
                  ? "tagsList"
                  : "noAction"
              }
            ></Tag>
          )}
        />
        <Column
          field="experience"
          header="Experience"
          body={(rowData) => (
            <Tag
              value={
                rowData.evaluationStatus === "pending" ||
                rowData.applicationCode === applicationCode ? (
                  <i
                    className="pi pi-spin pi-spinner"
                    style={{ fontSize: "1rem" }}
                  ></i>
                ) : rowData.evaluationStatus === "failed" ? (
                  "-"
                ) : (
                  rowData.profileAIEvaluation?.experienceScore
                )
              }
              className="fitContent text-dark"
              severity={
                rowData.evaluationStatus === ("failed" || "pending")
                  ? "noAction"
                  : rowData.profileAIEvaluation?.overallScore >= scoreFilter
                  ? "tagsList"
                  : "noAction"
              }
            ></Tag>
          )}
        />
        <Column
          field="domain"
          header="Domain"
          body={(rowData) => (
            <Tag
              value={
                rowData.evaluationStatus === "pending" ||
                rowData.applicationCode === applicationCode ? (
                  <i
                    className="pi pi-spin pi-spinner"
                    style={{ fontSize: "1rem" }}
                  ></i>
                ) : rowData.evaluationStatus === "failed" ? (
                  "-"
                ) : (
                  rowData.profileAIEvaluation?.domainScore
                )
              }
              className="fitContent text-dark"
              severity={
                rowData.evaluationStatus === ("failed" || "pending")
                  ? "noAction"
                  : rowData.profileAIEvaluation?.overallScore >= scoreFilter
                  ? "tagsList"
                  : "noAction"
              }
            ></Tag>
          )}
        />
        <Column
          field="qualification"
          header="Qualification"
          body={(rowData) => (
            <Tag
              value={
                rowData.evaluationStatus === "pending" ||
                rowData.applicationCode === applicationCode ? (
                  <i
                    className="pi pi-spin pi-spinner"
                    style={{ fontSize: "1rem" }}
                  ></i>
                ) : rowData.evaluationStatus === "failed" ? (
                  "-"
                ) : (
                  rowData.profileAIEvaluation?.qualificationsScore
                )
              }
              className="fitContent text-dark"
              severity={
                rowData.evaluationStatus === ("failed" || "pending")
                  ? "noAction"
                  : rowData.profileAIEvaluation?.overallScore >= scoreFilter
                  ? "tagsList"
                  : "noAction"
              }
            ></Tag>
          )}
        />
        <Column field="overallScore" header="Overall" body={overAll} />
        <Column
          expander={allowExpansion}
          style={{ width: "30px", paddingRight: "0px " }}
        />
        <Column body={downloadBtn} />
        <Column body={reevaluateBtn} />
      </DataTable>
    </>
  );
}
