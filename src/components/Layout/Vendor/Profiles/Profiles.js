import React, { useState, useEffect, useRef } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { setProducts } from "../../../../features/Profile/profileSlice";
import { Tag } from "primereact/tag";
import { GetProfile } from "../../../../services/profile/profileServices";
import { useDispatch, useSelector } from "react-redux";
import { Tooltip } from "primereact/tooltip";
import { Toast } from "primereact/toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GetJobByVendor } from "../../../../services/vendor/vendorServices";
import { Dropdown } from "primereact/dropdown";

const Profile = () => {
  const dispatch = useDispatch();

  //filters refactored
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useRef(null);
  const [filterText, setFilterText] = useState("");

  const [selectedProducts, setSelectedProducts] = useState(null);
  const dt = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [reRenderKey, setReRenderKey] = useState(0);
  const [jobTitleOptions, setJobTitleOptions] = useState([]);
  const [job, setJob] = useState(null);

  // Define public filters (URL) and private filters (State)
  const publicFilterKeys = ["jobCode", "isBest", "applicationCode"]; // Only these go into URL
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

  // //GetJobTitle options

  useEffect(() => {
    GetJobByVendor(null).then((data) => {
      let options = [];
      data?.forEach((obj) => {
        options.push({ id: obj.jobCode, title: obj.jobTitle });
      });

      setJobTitleOptions(options);
    });
  }, []);

  const fetchProfiles = async () => {
    setIsLoading(true);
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
      } = { ...publicFilters, ...privateFilters };
      const jsonData = {
        applicationCode: applicationCode === "" ? null : applicationCode,
        jobCode: jobCode === "" ? null : jobCode,
        experience: experience === "" ? null : experience,
        relevantExperience:
          relevantExperience === "" ? null : relevantExperience,
        rateCard: rateCard === "" ? null : rateCard,
        noticePeriod: noticePeriod === "" ? null : noticePeriod,
        statusID: status.id === undefined ? null : status?.id,
        locationID: location.id === undefined ? null : location?.id,
        isBest: isBest === undefined ? null : isBest === "true",
      };

      const data = await GetProfile(jsonData);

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
  }, [publicFilters, privateFilters, reRenderKey]);

  const handelSearch = () => {
    setPublicFilters({
      jobCode: job.id,
    });
  };

  const handelReset = () => {
    setPublicFilters(initialPublicFilters);
  };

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

  const formatCurrency = (value) => {
    return `₹${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  };

  const imageBodyTemplate = (rowData) => {
    return (
      <>
        <Tooltip target=".custome" />
        <span className="action-download " style={{ cursor: "pointer" }}>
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
  const truncateText = (text, maxLength = 15) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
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

  const header = (
    <div
      className="d-flex align-items-center justify-content-between py-2"
      key={reRenderKey}
    >
      <div className="col-md-6">
        <div className="row align-items-center justify-content-start ">
          <div className="col-md-4 d-flex flex-column">
            <Dropdown
              value={job}
              onChange={(e) => {
                setJob(e.target.value);
              }}
              options={jobTitleOptions}
              filter
              optionLabel="title"
              placeholder="Select JobTitle"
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
                placeholder="Search by Job Code  |  Job Title  |  Candidate  |  Total Exp.  |  Relevant Exp.  |  etc  "
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container-fluid" key={reRenderKey}>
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
                dataKey="id"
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
                  "jobCode",
                  "jobTitle",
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
                <Column
                  style={{ minWidth: "100px" }}
                  field="JobCode"
                  header="Job Code / Job Title"
                  body={title}
                />

                <Column
                  style={{ minWidth: "100px" }}
                  field="Candidate"
                  header="Candidate"
                  body={candidate}
                />

                <Column
                  style={{ minWidth: "100px" }}
                  body={TotalExperienceField}
                  field="experience"
                  header="Total Exp."
                  sortable
                />

                <Column
                  style={{ minWidth: "100px" }}
                  body={RelevantExperienceField}
                  header="Relevant Exp."
                  field="relevantExperience"
                  sortable
                />

                <Column
                  style={{ minWidth: "100px" }}
                  field="location"
                  header="Location"
                  //sortable
                />

                <Column
                  style={{ minWidth: "100px" }}
                  body={NoticePeriodField}
                  header="Notice Period"
                  field="noticePeriod"
                  sortable
                />

                <Column
                  style={{ minWidth: "100px", textAlign: "right" }}
                  field="rateCard"
                  header="Rate Card"
                  dataType="currency"
                  body={rateCard}
                  sortable
                />

                <Column
                  style={{ minWidth: "100px" }}
                  field="resume"
                  header="Resume"
                  body={imageBodyTemplate}
                />

                <Column
                  style={{ minWidth: "100px" }}
                  field="status"
                  header="Status"
                  body={statusBodyTemplate}
                  //sortable
                />
              </DataTable>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
