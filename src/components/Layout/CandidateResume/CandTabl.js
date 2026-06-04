import React, { useState, useEffect } from "react";
import { Button } from "primereact/button";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useSelector } from "react-redux";
import { Sidebar } from "primereact/sidebar";
import Analysis from "./Profile/Analysis";
import { useDispatch } from "react-redux";
import { setToInitialState } from "../../../features/CandidateAnalysis/candidateAnalysisSlice";
import { GetJob } from "../../../services/candidate/candidateService";
import JD from "../JD";
import { useNavigate } from "react-router-dom";
import { ConfirmDialog } from "primereact/confirmdialog";

const CandTabl = ({ filterText }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [Job, setJob] = useState([]);
  const [jobCode, setJobCode] = useState(null);
  const [reRenderKey, setReRenderKey] = useState(0);
  useEffect(() => {
    GetJob().then((data) => {
      if (data !== null)
        setJob(
          data.map((item) => ({
            ...item,
          }))
        );
    });
  }, [reRenderKey]);
  const [visible, setVisible] = useState(false);
  const [jdVisible, setJdVisible] = useState(false);
  const customHeader = (
    <div className="d-flexflex align-items-center gap-2">
      <span className="me-2">Profile Analysis</span>
    </div>
  );

  const actionBodyTemplate = (rowData) => {
    return (
      <>
        <Button
          className="mx-1"
          label="Analyse CVs"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="18"
              viewBox="0 0 15 13"
            >
              <defs>
                <linearGradient
                  id="linear-gradient"
                  x2="1"
                  gradientUnits="objectBoundingBox"
                >
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#fff" />
                </linearGradient>
                <clipPath id="clipPath">
                  <rect
                    id="Rectangle_15064"
                    data-name="Rectangle 15064"
                    width="15"
                    height="13"
                    transform="translate(-0.456 0.252)"
                    fill="url(#linear-gradient)"
                  />
                </clipPath>
              </defs>
              <g
                id="Galaxy_AI_Star"
                transform="translate(0.456 -0.252)"
                clipPath="url(#clipPath)"
              >
                <g
                  id="Group_11591"
                  data-name="Group 11591"
                  transform="translate(1.103 0.691)"
                >
                  <path
                    id="Path_8178"
                    data-name="Path 8178"
                    d="M10.032,10.989a.344.344,0,0,1,.643,0l1.045,2.7a.345.345,0,0,0,.155.179l2.235,1.165a.347.347,0,0,1,0,.605l-2.194,1.155a.345.345,0,0,0-.155.179l-1.085,2.708a.344.344,0,0,1-.643,0L8.976,16.969a.345.345,0,0,0-.155-.179L6.6,15.636a.347.347,0,0,1,0-.605l2.229-1.165a.345.345,0,0,0,.155-.179Z"
                    transform="translate(-3.362 -9.512)"
                    fill="url(#linear-gradient)"
                  />
                  <path
                    id="Path_8181"
                    data-name="Path 8181"
                    d="M7.636,10.839a.116.116,0,0,1,.217,0l.352.909a.116.116,0,0,0,.052.06l.753.393a.117.117,0,0,1,0,.2l-.739.389a.116.116,0,0,0-.052.06l-.366.912a.116.116,0,0,1-.217,0l-.356-.912a.116.116,0,0,0-.052-.06L6.479,12.4a.117.117,0,0,1,0-.2l.751-.393a.116.116,0,0,0,.052-.06Z"
                    transform="translate(-4.496 -10.764)"
                    fill="url(#linear-gradient)"
                  />
                  <path
                    id="Path_8182"
                    data-name="Path 8182"
                    d="M7.636,10.839a.116.116,0,0,1,.217,0l.352.909a.116.116,0,0,0,.052.06l.753.393a.117.117,0,0,1,0,.2l-.739.389a.116.116,0,0,0-.052.06l-.366.912a.116.116,0,0,1-.217,0l-.356-.912a.116.116,0,0,0-.052-.06L6.479,12.4a.117.117,0,0,1,0-.2l.751-.393a.116.116,0,0,0,.052-.06Z"
                    transform="translate(2.073 -1.719)"
                    fill="url(#linear-gradient)"
                  />
                  <path
                    id="Subtraction_1"
                    data-name="Subtraction 1"
                    d="M2.94,6.82a.252.252,0,0,1-.24-.166L1.911,4.631A.259.259,0,0,0,1.795,4.5L.133,3.634a.259.259,0,0,1,0-.452L1.8,2.311a.259.259,0,0,0,.116-.134L2.7.162a.257.257,0,0,1,.48,0L3.5.984,3.08,1.2a.964.964,0,0,0,0,1.684L5.137,3.955,4.107,4.5a.258.258,0,0,0-.116.134L3.18,6.654a.252.252,0,0,1-.24.166Z"
                    transform="translate(0 3.763)"
                    fill="url(#linear-gradient)"
                  />
                </g>
              </g>
            </svg>
          }
          severity="secondary"
          size="small"
          onClick={() => {
            setVisible(true);
            setJobCode(rowData.jobCode);
          }}
          disabled={rowData.totalProfiles === 0}
        />
        <Button
          className="mx-1"
          label="View JD"
          size="small"
          outlined
          severity="secondary"
          onClick={() => handleJdView(rowData.jobCode)}
        />
      </>
    );
  };
  const handleJdView = async (jobCode) => {
    setJobCode(jobCode);
    setJdVisible(true);
  };

  const redirectToProfileMaster = (filter) => {
    dispatch(setToInitialState());
    navigate(`/profile?${filter.toString()}`);
  };
  const profilesCountTemplate = (rowData) => {
    return (
      <Button
        label={rowData.totalProfiles}
        style={{ cursor: "pointer" }}
        onClick={(e) =>
          redirectToProfileMaster(
            new URLSearchParams({
              jobCode: rowData.jobCode,
            })
          )
        }
        outlined
        rounded
        text
        tooltip="click to see"
        tooltipOptions={{ position: "top" }}
        disabled={rowData.totalProfiles === 0}
      ></Button>
    );
  };

  const bestSuitableCountTemplate = (rowData) => {
    return (
      <Button
        label={rowData.bestSuitableProfiles}
        style={{ cursor: "pointer" }}
        onClick={(e) =>
          redirectToProfileMaster(
            new URLSearchParams({
              jobCode: rowData.jobCode,
              isBest: true,
            })
          )
        }
        outlined
        rounded
        text
        tooltip="click to see"
        tooltipOptions={{ position: "top" }}
        disabled={rowData.bestSuitableProfiles === 0}
      ></Button>
    );
  };
  return (
    <>
      <ConfirmDialog />
      <div className="">
        <DataTable
          value={Job}
          rows={10}
          paginatorTemplate=" FirstPageLink PrevPageLink CurrentPageReport NextPageLink LastPageLink"
          currentPageReportTemplate="{first} to {last} of {totalRecords}"
          globalFilter={filterText}
          emptyMessage="No record found"
          paginator
          rowsPerPageOptions={[5, 10, 25]}
        >
          <Column field="jobCode" header="Job Code"></Column>
          <Column field="requitionTitle" header="Requisition Title"></Column>
          <Column field="peNumber" header="PE Number"></Column>
          <Column field="jobTitle" header="Job Title"></Column>
          <Column field="designation" header="Designation"></Column>
          <Column
            field="totalProfiles"
            header="Profile Received"
            body={profilesCountTemplate}
          ></Column>
          <Column
            field="bestSuitableProfiles"
            header="Best Suitable"
            body={bestSuitableCountTemplate}
          ></Column>
          <Column body={actionBodyTemplate} exportable={false}></Column>
        </DataTable>
      </div>
      <Sidebar
        header={customHeader}
        visible={visible}
        onHide={() => {
          setVisible(false);
          setJobCode(null);
          dispatch(setToInitialState());
        }}
        className="bigSidebar"
        position="right"
      >
        <Analysis jobCode={jobCode} setReRenderKey={setReRenderKey} />
      </Sidebar>
      <JD jobCode={jobCode} jdVisible={jdVisible} setJdVisible={setJdVisible} />
    </>
  );
};

export default CandTabl;
