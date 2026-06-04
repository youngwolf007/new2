import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Column } from "primereact/column";
import { setProducts } from "../../../features/Profile/profileSlice";
import { Button } from "primereact/button";
import { GetDropdown } from "../../../services/common/commonService";
import { Tag } from "primereact/tag";
import { DownloadResume } from "../../../services/profile/profileServices";
import { Dropdown } from "primereact/dropdown";
import { GetProfile } from "../../../services/profile/profileServices";
import { useDispatch, useSelector } from "react-redux";
import { headerElement, headerElementEvaluation } from "../../../utils/commonUtils";
import ProfileEvaluation from "./ProfileEvaluation";
import { Tooltip } from "primereact/tooltip";
import ProfileLog from "./ProfileLog";
import ViewEmployee from "../Employee/ViewEmployee";
import { Toast } from "primereact/toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GetReqDropDown } from "../../../services/Requisition/RequisitionServices";
import AddEmployee from "../Employee/AddEmployee";
import { MultiSelect } from "primereact/multiselect";
import { OverlayPanel } from "primereact/overlaypanel";
import { GetOnboardingEmployee } from "../../../services/employee/employeeServices";
import { AdvanceSearch } from "./AdvanceSearch";
import ProfileAiAnalysisDetails from "../ProfileAiEvalutionDetails/ProfileAiAnalysisDetails";

const Profile = () => {
  const dispatch = useDispatch();

  //filters refactored
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [reRenderKey, setReRenderKey] = useState(0);
  const { currentRole } = useSelector((state) => state.auth);

  // Define public filters (URL) and private filters (State)
  const publicFilterKeys = ["jobCode", "isBest", "applicationCode","reqCode"]; // Only these go into URL
  const privateFilterKeys = [
    "experience",
    "relevantExperience",
    "rateCard",
    "noticePeriod",
    "status",
    "location",
  ]; // Kept in state

  // Extract only public filters from URL
  const initialPublicFilters = Object.fromEntries(
    Array.from(searchParams.entries()).filter(([key]) =>
      publicFilterKeys.includes(key)
    )
  );

  // Store public filters (from URL) & private filters (in state)
  const [publicFilters, setPublicFilters] = useState(initialPublicFilters);
  const [privateFilters, setPrivateFilters] = useState({
    experience: "",
    relevantExperience: "",
    rateCard: "",
    noticePeriod: "",
    status: "",
    location: "",
  });
  const products = useSelector((state) => state.profile.products);

  const fetchProfiles = async () => {
    setIsLoading(true);

    const parameter = {
      vendorId: vendor !== null ? vendor?.id : null,
    };
    const ReqCode= req !== null ? req?.id : null;
    try {
      const {
        applicationCode,
        isBest,
        jobCode,
        experience,
        relevantExperience,
        rateCard,
        noticePeriod,
        status,
        location,
        reqCode
      } = { ...publicFilters, ...privateFilters };
      const jsonData = {
        applicationCode: applicationCode === "" ? null : applicationCode,
        jobCode: jobCode === "" ? null : jobCode,
        reqCode: reqCode === "" ? ReqCode : reqCode,
        experience: experience === "" ? null : experience,
        relevantExperience: relevantExperience === "" ? null : relevantExperience,
        rateCard: rateCard === "" ? null : rateCard,
        noticePeriod: noticePeriod === "" ? null : noticePeriod,
        statusID: status.id === undefined ? null : status?.id,
        locationID: location.id === undefined ? null : location?.id,
        isBest: isBest === undefined ? null : isBest === "true",
      };
      const data = await GetProfile({ ...jsonData, ...parameter });

      if (data !== null) dispatch(setProducts(data));
    } catch (err) {
      setError("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  // Fetch profiles when filters change
  useEffect(() => {
    fetchProfiles(publicFilters, privateFilters);
    return () => {
      dispatch(setProducts([]));
    };
  }, [publicFilters, privateFilters, reRenderKey, currentRole]);

  // Handle filter updates
  const handleApplyFilters = (newPublicFilters, newPrivateFilters) => {
    const mergedPublicFilters = {
      ...initialPublicFilters,
      ...newPublicFilters,
    };
    // Remove empty or undefined parameters
    const filteredPublicFilters = Object.fromEntries(
      Object.entries(mergedPublicFilters).filter(
        ([_, value]) => value !== undefined && value !== ""
      )
    );
    setPublicFilters(filteredPublicFilters);
    setPrivateFilters(newPrivateFilters);
    // Update only public filters in URL
    const queryParams = new URLSearchParams(filteredPublicFilters).toString();
    navigate(`/profile?${queryParams}`, { replace: true });
  };
  // Reset all filters except the original URL parameters
  const handleCloseFilters = () => {
    setPublicFilters(initialPublicFilters); // Reset public filters to the original URL values
    setPrivateFilters({
      experience: "",
      relevantExperience: "",
      rateCard: "",
      noticePeriod: "",
      status: "",
      location: "",
    });
    // Remove undefined or empty query parameters
    const filteredParams = Object.fromEntries(
      Object.entries(initialPublicFilters).filter(
        ([_, value]) => value !== undefined && value !== ""
      )
    );

    navigate(`/profile?${new URLSearchParams(filteredParams).toString()}`, {
      replace: true,
    });
  };

  const toast = useRef(null);
  const role = useSelector((state) => state.auth.currentRole);

  const [vendorOptions, setVendorOptions] = useState([]);
  const [vendor, setVendor] = useState(null);
  const [reqOptions, setReqOptions] = useState([]);
  const [req, setReq] = useState(null);

  const [filterText, setFilterText] = useState("");

  //model
  const [visible, setVisible] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [subHeaderText, setSubHeaderText] = useState("");

  //Profile log
  const [visibleLog, setVisibleLog] = useState(false);

  //AddEmployee
  const [visibleAddEmployee, setVisibleAddEmployee] = useState(false);

  //View Employee
  const [visibleViewEmployee, setVisibleViewEmployee] = useState(false);
  const [viewEmployeeData, setViewEmployeeData] = useState(null);

  //View Analysis
  const [visibleAIAnalysis, setVisibleAIAnalysis] = useState(false);

  const [selectedProducts, setSelectedProducts] = useState(null);
  const dt = useRef(null);
  const toggelColumn = [
   { name: "Req Code / Req Title", visible: true },
    { name: "Job Code / Job Title", visible: true },
    { name: "PE Number", visible: true },
    { name: "Vendor Name", visible: false },
    { name: "Candidate Name", visible: true },
    { name: "Total Experience", visible: true },
    { name: "Relevant Experience", visible: true },
    { name: "Location", visible: false },
    { name: "Notice Period", visible: true },
    { name: "Rate Card", visible: true },
    { name: "Resume", visible: false },
    { name: "Status", visible: true },
    { name: "Remark", visible: false },
  ];
  const [visibleColumns, setVisibleColumns] = useState([]);

  useEffect(() => {
    setVisibleColumns(toggelColumn.filter((col) => col.visible === true));
  }, []);

  const op = useRef(null);
  const onColumnToggle = (event) => {
    let selectedColumns = event.value;

    let orderedSelectedColumns = toggelColumn.filter((col) =>
      selectedColumns.some((sCol) => sCol.name === col.name)
    );

    setVisibleColumns(orderedSelectedColumns);
  };

  useEffect(() => {
    //Vendor list
    GetDropdown(["Vendor"]).then((data) => {
      if (data !== null)
        setVendorOptions([
          ...data[0],
          {
            id: "0",
            title: "OTHERS",
          },
        ]);
    });

    //requisiton List
    GetReqDropDown().then((data) => {
      if (data !== null) setReqOptions(data);
    });
  }, [currentRole]);

  const handelEvaluation = (rowData) => {
    if (["PMG", "PM", "HR"].includes(role)) {
      setVisible(true);
      setSelectedRow(rowData);
      setSubHeaderText(role);
    }
  };

  const handelLog = (rowData) => {
    setVisibleLog(true);
    setSelectedRow(rowData);
    setSubHeaderText("Log");
  };

  const handelAddEmployee = (rowData) => {
    setVisibleAddEmployee(true);
    setSelectedRow(rowData);
    setSubHeaderText("Add Employee");
  };

  const handelViewEmployee = async (rowData) => {
    const res = await GetOnboardingEmployee(rowData?.jobApplicationCode);
    if (res?.isSuccess) {
      setVisibleViewEmployee(true);
      setViewEmployeeData(res?.result);
      setSelectedRow(rowData);
    } else {
      toast.current.show({
        severity: "error",
        summary: "Employee not found!",
        life: 2000,
      });
    }
  };

  const handelViewAnalysis = (rowData) => {
    setVisibleAIAnalysis(true);
    setSelectedRow(rowData);
  };

  const handelSearch = () => {
    if (vendor !== null || req !== null) {
      const parameter = {
        vendorId: vendor?.id,
        ReqCode: req?.id,
        ...publicFilters,
      };

      GetProfile(parameter).then((data) => {
        dispatch(setProducts(data));
      });
    }
  };

  const handelReset = () => {
    GetProfile({ ...publicFilters }).then((data) => {
      dispatch(setProducts(data));
    });

    setVendor(null);
    setReq(null);
  };

  const formatCurrency = (value) => {
    return `₹${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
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

  const imageBodyTemplate = (rowData) => {
    return (
      <>
        <Tooltip target=".custome" />
        <span
          className="action-download "
          onClick={() => handleDownload(rowData.resume)}
          style={{ cursor: "pointer" }}
        >
          <i
            className="custome pi pi-download me-2"
            data-pr-tooltip={`Download ${rowData.fullName} Resume`}
            data-pr-position="top"
          ></i>
        </span>
      </>
    );
  };

  const rateCard = (rowData) => {
    return formatCurrency(rowData.rateCard);
  };

  const statusBodyTemplate = (rowData) => {
    return (
      <>
        <Tag value={rowData.status} severity={getSeverity(rowData)}></Tag>
      </>
    );
  };

  const evaluationTemplate = (rowData) => {
    return (
      <>
        <Button
          icon="pi pi-eye"
          size="small"
          className="btn border rounded-1 m-2 me-2"
          onClick={() => handelLog(rowData)}
        />
        {["PMG", "PM", "HR"].includes(role) &&
          rowData.status !== "Candidate joined" &&
          rowData.status !== "Backout" && (
            <Button
              label="Change Status"
              size="small"
              className="btn border rounded-1 m-2 me-2"
              onClick={() => handelEvaluation(rowData)}
            />
          )}

        {rowData.status === "Candidate onboarding" &&
          ["PMG", "HR"].includes(role) &&
          rowData.isOnBoarding === false && (
            <Button
              label="+ Add Employee"
              size="small"
              className="btn  border rounded-1 m-2 me-2"
              onClick={() => handelAddEmployee(rowData)}
            />
          )}

        {rowData.isOnBoarding === true && (
          <Button
            label="View Employee"
            size="small"
            className="btn  border rounded-1 m-2 me-2"
            onClick={() => handelViewEmployee(rowData)}
          />
        )}

        {rowData.profileAIEvaluation && (
          <Button
            label="View Analysis"
            size="small"
            className="btn  border rounded-1 m-2 me-2"
            onClick={() => handelViewAnalysis(rowData)}
          />
        )}
      </>
    );
  };

  const candidate = (rowData) => {
    return (
      <div
        className="custom-tooltip d-flex justify-content-start flex-column nowrapCls "
        // data-pr-tooltip="This is a tooltip"
        // data-pr-position="top"
      >
        <strong>{rowData.fullName}</strong>
        <span>{rowData.phone}</span>
        <small className="text-muted">{rowData.email}</small>
      </div>
    );
  };

  const title = (rowData) => {
    return (
      <>
        <Tooltip target=".custome" />
        <div className="d-flex justify-content-start flex-column nowrapCls">
          <strong>{rowData.jobCode}</strong>

          <span
            className="custome"
            data-pr-tooltip={rowData.jobTitle}
            data-pr-position="top"
          >
            {truncateText(rowData.jobTitle, 20)}
          </span>
        </div>
      </>
    );
  };

    const titlereq = (rowData) => {
    return (
      <>
        <Tooltip target=".custome" />
        <div className="d-flex justify-content-start flex-column nowrapCls">
          <strong>{rowData.reqCode}</strong>

          <span
            className="custome"
            data-pr-tooltip={rowData.requitionTitle}
            data-pr-position="top"
          >
            {truncateText(rowData.requitionTitle, 20)}
          </span>
                              <span
            className="custome"
            data-pr-tooltip={rowData.peNumber}
            data-pr-position="top"
          >
            {truncateText(rowData.peNumber, 20)}
          </span>
        </div>
      </>
    );
  };
  const truncateText = (text, maxLength = 15) => {
    return text?.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };
  const TotalExperienceField = (rowData) => {
    return `${rowData.experience} ${rowData.experienceUnit}`;
  };
  const RelevantExperienceField = (rowData) => {
    return `${rowData.relevantExperience} ${rowData.experienceUnit}`;
  };
  const NoticePeriodField = (rowData) => {
    return `${rowData.noticePeriod} ${rowData.noticePeriodUnit}`;
  };
  const getSeverity = (product) => {
    switch (product.status) {
      case "Profile shared with PMG":
        return "shortlist";

      case "Profile rejected":
        return "reject";

      case "Pending":
        return "pending";

      case "Profile reviewed":
        return "shortlist";

      case "Schedule L1 Interview":
        return "pending";

      case "Schedule L2 Interview":
        return "pending";

      case "Schedule L3 Interview":
        return "pending";

      case "Shortlisted":
        return "shortlist";

      case "Profile shared with PM":
        return "shortlist";

      case "Candidate onboarding":
        return "accepted";

      case "Candidate joined":
        return "closed";

      case "Backout":
        return "closed";

      default:
        return null;
    }
  };
  // const confirm1 = (event) => {
  //   confirmPopup({
  //     group: "headless",
  //     target: event.currentTarget,
  //     message: "Are you sure you want to proceed?",
  //     icon: "pi pi-exclamation-triangle",
  //     defaultFocus: "accept",
  //   });
  // };
  const header = (
    <div
      className="d-flex align-items-center justify-content-between py-2"
      key={reRenderKey}
    >
      <div className="col-md-6">
        <div className="row align-items-center justify-content-start ">
          {currentRole !== "HR" && (
            <div className="col-md-4 d-flex flex-column">
              <Dropdown
                value={vendor}
                onChange={(e) => {
                  setVendor(e.target.value);
                }}
                options={vendorOptions}
                filter
                optionLabel="title"
                placeholder="Select Vendor"
              />
            </div>
          )}

          <div className="col-md-4 d-flex flex-column">
            <Dropdown
              value={req}
              onChange={(e) => {
                setReq(e.target.value);
              }}
              options={reqOptions}
              filter
              optionLabel="title"
              placeholder="Select Requisition"
            />
          </div>
          <div className="col-auto d-flex flex-column ">
            <button
              type="button"
              className="btn btn-dark rounded-1"
              onClick={handelSearch}
            >
              Search
            </button>
          </div>
          <div className="col-auto d-flex flex-column ">
            <button
              type="button"
              className="btn btn-dark rounded-1"
              onClick={handelReset}
            >
              Reset
            </button>
          </div>
        </div>
      </div>
      <div className="col-md-6">
        <div className="row align-items-center justify-content-end ">
          <div className="col-md-10 d-flex flex-column">
            <div className="input-group my-2 my-md-0">
              <input
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                type="text"
                className="form-control no-focus"
                placeholder="Search by Job Code  |  Requisition Title  |  Candidate  |  Total Exp.  |  Relevant Exp.  |  etc  "
              />
              <AdvanceSearch
                publicFilters={publicFilters}
                privateFilters={privateFilters}
                lockedPublicFilters={initialPublicFilters}
                onApply={handleApplyFilters}
                onClose={handleCloseFilters}
              />
            </div>
          </div>
          <div className="col-auto d-flex flex-column">
            <Button
              icon="pi pi-search"
              rounded
              outlined
              severity="success"
              aria-label="Search"
              onClick={(e) => op.current.toggle(e)}
            />
            <OverlayPanel
              ref={op}
              closeOnEscape
              dismissable={false}
              className="filterColoumn"
            >
              <div className="row">
                <div className="col-sm-12">
                  <MultiSelect
                    value={visibleColumns}
                    options={toggelColumn}
                    optionLabel="name"
                    onChange={onColumnToggle}
                    virtualScrollerOptions={{ itemSize: 43 }}
                    maxSelectedLabels={1}
                    className="w-100"
                    placeholder="Select Columns"
                  />
                </div>
              </div>
            </OverlayPanel>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-fluid" key={reRenderKey}>
      {/* <ConfirmPopup
        group="headless"
        content={({ message, acceptBtnRef, rejectBtnRef, hide }) =>
          <div className="bg-gray-900 text-white border-round p-3">
            <span>{message}</span>

          </div>
        }
      /> */}
      <Toast ref={toast} position="top-right" />
      <div className="row h-100">
        <div className="col-sm-12 col-xl-12">
          <div className="card h-100  user-profile border-0">
            <div className="card-header bg-white">
              <div className="row align-items-center">
                <div className="col-md-7">
                  <h5 className="m-0 headingCard">Profile Master</h5>
                </div>
              </div>
            </div>
            <div className="card-body p-0">
              <DataTable
                ref={dt}
                value={products}
                size="small"
                stripedRows
                selection={selectedProducts}
                onSelectionChange={(e) => setSelectedProducts(e.value)}
                dataKey="jobApplicationCode"
                paginator
                rows={10}
                rowsPerPageOptions={[5, 10, 25]}
                scrollable
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
                currentPageReportTemplate="Showing {first} to {last} of {totalRecords} Profiles"
                header={header}
                emptyMessage="No candidate found."
                columnResizeMode="expand"
                resizableColumns
                globalFilter={filterText}
                globalFilterFields={[
                  "reqCode",
                  "requitionTitle",
                  "jobCode",
                  "jobTitle",
                  "peNumber",
                  "vendorName",
                  "fullName",
                  "phone",
                  "email",
                  "experience",
                  "relevantExperience",
                  "location",
                  "noticePeriod",
                  "currency",
                  "status",
                  "rateCard",
                ]}
              >
                {visibleColumns.map(
                  (col) =>
                    col.name === "Req Code / Req Title" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="Req Code"
                        header="Req Code / Req Title / PE No."
                        body={titlereq}
                      />
                    )
                )}

                {visibleColumns.map(
                  (col) =>
                    col.name === "Job Code / Job Title" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="JobCode"
                        header="Job Code / Job Title"
                        body={title}
                      />
                    )
                )}

                {visibleColumns.map(
                  (col) =>
                    col.name === "Vendor Name" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="vendorName"
                        header="Vendor Name"
                        sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Candidate Name" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="Candidate"
                        header="Candidate"
                        body={candidate}
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Total Experience" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        body={TotalExperienceField}
                        field="experience"
                        header="Total Exp."
                        sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Relevant Experience" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        body={RelevantExperienceField}
                        header="Relevant Exp."
                        field="relevantExperience"
                        sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Location" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="location"
                        header="Location"
                        //sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Notice Period" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        body={NoticePeriodField}
                        header="Notice Period"
                        field="noticePeriod"
                        sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Rate Card" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px", textAlign: "right" }}
                        field="rateCard"
                        header="Rate Card"
                        dataType="currency"
                        body={rateCard}
                        sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Resume" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="resume"
                        header="Resume"
                        body={imageBodyTemplate}
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Status" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="status"
                        header="Status"
                        body={statusBodyTemplate}
                        //sortable
                      />
                    )
                )}
                {visibleColumns.map(
                  (col) =>
                    col.name === "Remark" && (
                      <Column
                        key={col.name}
                        style={{ minWidth: "100px" }}
                        field="remark"
                        header="Remark"
                      />
                    )
                )}

                <Column
                  style={{ minWidth: "100px" }}
                  header="Action"
                  body={evaluationTemplate}
                ></Column>
              </DataTable>

              {/* popup status change */}
              {selectedRow && (
                <Dialog
                  visible={visible}
                  modal
                  header={headerElementEvaluation("Evaluation", subHeaderText, selectedRow.fullName+'  - ('+selectedRow.jobCode+')')}
                  maximizable
                  style={{ width: "35vw" }}
                  onHide={() => {
                    if (!visible) return;
                    setVisible(false);
                    setSelectedRow(null);
                  }}
                >
                  <ProfileEvaluation
                    setVisible={setVisible}
                    selectedRow={selectedRow}
                    setSelectedRow={setSelectedRow}
                    setReRenderKey={setReRenderKey}
                  />
                </Dialog>
              )}

              {/* popup  log dialog */}
              {selectedRow && (
                <Dialog
                  visible={visibleLog}
                  modal
                  header={headerElement("Evaluation", subHeaderText)}
                  maximizable
                  style={{ width: "60vw" }}
                  onHide={() => {
                    if (!visibleLog) return;
                    setVisibleLog(false);
                    setSelectedRow(null);
                  }}
                >
                  <ProfileLog selectedRow={selectedRow} />
                </Dialog>
              )}

              {/* popup add employee */}
              {selectedRow && (
                <Dialog
                  visible={visibleAddEmployee}
                  modal
                  header={headerElement("Employee", "Add Employee")}
                  maximizable
                  style={{ width: "60vw" }}
                  onHide={() => {
                    if (!visibleAddEmployee) return;
                    setVisibleAddEmployee(false);
                    setSelectedRow(null);
                  }}
                >
                  <AddEmployee
                    setVisibleAddEmployee={setVisibleAddEmployee}
                    setSelectedRow={setSelectedRow}
                    selectedRow={selectedRow}
                  />
                </Dialog>
              )}
              {selectedRow && (
                <ProfileAiAnalysisDetails
                  data={selectedRow}
                  isVisible={visibleAIAnalysis}
                  setVisible={setVisibleAIAnalysis}
                />
              )}

              {selectedRow && (
                <Dialog
                  visible={visibleViewEmployee}
                  modal
                  header={headerElement("Employee", "View Employee")}
                  maximizable
                  style={{ width: "60vw" }}
                  onHide={() => {
                    if (!visibleViewEmployee) return;
                    setVisibleViewEmployee(false);
                    setSelectedRow(null);
                  }}
                >
                  <ViewEmployee viewEmployeeData={viewEmployeeData} />
                </Dialog>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
