import React, { useEffect, useRef, useState } from "react";
import StatCard from "./StatCard";
import HorizontalBarChart from "./HorizontalBarChart";
import RequisitionTable from "./RequisitionTable";
import { Calendar } from "primereact/calendar";
import { Button } from "primereact/button";

import { Toast } from "primereact/toast";
import {GetHRCandidateDashboardData,GetHRDashboardData,GetHRDasbordAllData} from "../../../../services/HR/HRService";
import "./css/employeeDashboard.css";
import Loader from "../../../Loader";
export default function EmployeeDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [error, setError] = useState("");
  const [preChartDisplayData, setPreChartDisplayData] = useState([]);
  const [ChartDisplayName, setPreChartDisplayName] = useState([]);
  const [ChartCountOnboardingEmployeeItem, setchartCountOnboardingEmployeeItem] = useState(0);
  const [ChartCountInitialteEmployeeItem, setchartCountInitialteEmployeeItem] = useState(0);
  const [ChartCountPreEmployeeItem, setchartCountPreEmployeeItem] = useState(0);
  const [ChartCountPostEmployeeItem, setchartCountPostEmployeeItem] = useState(0);
  const [postChartDisplayData, setPostChartDisplayData] = useState([]);
  const toast = useRef(null);
  const _preChartDisplayData = [];
  const _postChartDisplayData = [];
  const _ChartDisplayName = [];
  const [showLoader, setShowLoader] = useState(false);
  useEffect(() => {
    try {
       getDataCountAll();
    }
    catch (ex)
    {
      console.log(ex);
    }
   
  }, []);

  async function getDataCountAll() {
    const allData = await GetHRDasbordAllData(null, null);
    setchartCountOnboardingEmployeeItem(allData[0].candidateCount);
    setchartCountInitialteEmployeeItem(allData[1].candidateCount);
    setchartCountPreEmployeeItem(allData[2].candidateCount);
    setchartCountPostEmployeeItem(allData[3].candidateCount);
    }

  useEffect(() => {
    try {
      getdate();
    }
    catch (ex)
    {
      console.log(ex);
    }
  }, []);
  async function getdate() {
    setShowLoader(true)
    const data = await GetHRDashboardData(null, null);
    _preChartDisplayData.push(
      ...data
        ?.filter((a) => a?.documentType === "pre")
        .map((b) => b?.candidateCount),
    );
    setPreChartDisplayData(_preChartDisplayData);
    _postChartDisplayData.push(
      ...data
        ?.filter((a) => a?.documentType === "post")
        .map((b) => b?.candidateCount),
    );
    setPostChartDisplayData(_postChartDisplayData);
    _ChartDisplayName.push(
      ...data?.filter((a) => a?.documentType === "post").map((b) => b?.status),
    );
    setPreChartDisplayName(_ChartDisplayName);
     setShowLoader(false)
  }
  const handelSearch = async () => {
    let error = "";
    if (!fromDate || !toDate) {
      error = "Both dates are required";
    }

    if (fromDate > toDate) {
      error = "From Date cannot be greater than To Date";
    }
    if (error === "") {
      const data = await GetHRDashboardData(fromDate, toDate);
      preChartDisplayData.push(
        ...data
          ?.filter((a) => a?.documentType === "pre")
          .map((b) => b?.candidateCount),
      );
      postChartDisplayData.push(
        ...data
          ?.filter((a) => a?.documentType === "post")
          .map((b) => b?.candidateCount),
      );
    const allData = await GetHRDasbordAllData(fromDate, toDate);
    setchartCountOnboardingEmployeeItem(allData[0].candidateCount);
    setchartCountInitialteEmployeeItem(allData[1].candidateCount);
    setchartCountPreEmployeeItem(allData[2].candidateCount);
    setchartCountPostEmployeeItem(allData[3].candidateCount);

    } else {
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              <li>{error}</li>
            </ul>
          </div>
        ),
        life: 3000,
      });
    }
  };

  const handelChartClick = async (statusname, docType, count) => {
    let error = "";

    if (fromDate > toDate) {
      error = "From Date cannot be greater than To Date";
    }
    if (error === "") {
      const data = await GetHRCandidateDashboardData(
        fromDate,
        toDate,
        statusname,
        docType,
      );
      setDashboardData(data);
    } else {
      toast.current.show({
        severity: "error",
        summary: "Required Fields",
        content: () => (
          <div className="p-toast-message-content" style={{ width: "100%" }}>
            <ul>
              <li>{error}</li>
            </ul>
          </div>
        ),
        life: 3000,
      });
    }
  };
  
  return (
    <>
      <Toast ref={toast} />
      <div className="app-container  pre-post">
        <div className="row mb-3 align-items-end">
          <div className="col-md-3 user-profile">
            <label className="form-label">From Date</label>
           
            <input
              type="date"
              className="form-control form-control-sm"
              onChange={(e) => setFromDate(e.target.value)}
              value={fromDate}
              
            />
          </div>
          <div className="col-md-3 user-profile">
           <label className="form-label">To Date</label>
              <input
              type="date"
              className="form-control form-control-sm"
              onChange={(e) => setToDate(e.target.value)}
              value={toDate}
            />
          </div>
          <div className="col-md-3">
            <Button className="btn btn-dark rounded-1" label="Search" onClick={handelSearch} />
          </div>
        </div>
        <div className="row">
          <div className="col-md-3">
            <div className="row g-3 mb-4">
              <div className="col-md-12">
                <StatCard
                  title="Onboarding Employee"
                  value={ChartCountOnboardingEmployeeItem}
                  icon="OnboardingEmployee"
                  color="purple"
                />
              </div>
              <div className="col-md-12">
                <StatCard
                  title="Candidate Initiations Pending"
                  value={ChartCountInitialteEmployeeItem}
                  icon="CandidateInitiationsPending"
                  color="red"
                />
              </div>
              <div className="col-md-12">
                <StatCard
                  title="Total Pre"
                  value={ChartCountPreEmployeeItem}
                  icon="TotalPre"
                  color="blue"
                />
              </div>
              <div className="col-md-12">
                <StatCard
                  title="Total Post"
                  value={ChartCountPostEmployeeItem}
                  icon="TotalPost"
                  color="blue"
                />
              </div>
            </div>
          </div>
          <div className="col-md-9 pb-2">
            <div className="row g-3 h-100  mb-4">
              <div className="col-md-6">
                {showLoader && <Loader/>  }
                <HorizontalBarChart 
                  title="Pre Offers Candidates"
                  docType="pre"
                  onClick={handelChartClick}
                  chartData={preChartDisplayData}
                  ChartBarName={ChartDisplayName}
                    />
              </div>
              <div className="col-md-6">
                <HorizontalBarChart
                  title="Post Offers Candidates"
                  docType="post"
                  onClick={handelChartClick}
                  chartData={postChartDisplayData}
                  ChartBarName={ChartDisplayName}
                />
              </div>
            </div>
          </div>
        </div>

        {dashboardData && dashboardData.length > 0 && (
          <RequisitionTable data={dashboardData} />
        )}
      </div>
    </>
  );
}
