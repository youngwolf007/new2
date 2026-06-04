import React, { useEffect, useState, useRef } from "react";
import TempTable from "./TempTable";
import { Toast } from "primereact/toast";
import AddProfileForm from "./Form";
import { CardBody } from "react-bootstrap";
import {
  GetProfiles,
  AddProfile as postProfile,
  DeleteProfile as deleteProfile,
} from "../../../services/profile/profileServices";
import { Dialog } from "primereact/dialog";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

export const AddProfile = ({ jobcode, isVisible, setIsVisible }) => {
  const [profiles, setProfiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const toast = useRef(null);
  const navigate = useNavigate();
  const role = useSelector((state) => state.auth.currentRole);
  useEffect(() => {
    if (jobcode) fetchProfiles();
  }, [jobcode]);

  const fetchProfiles = async () => {
    setIsLoading(true);
    try {
      const data = await GetProfiles({ JobCode: jobcode });
      setProfiles(data);
    } catch (err) {
      setError("Failed to load data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async (profileData) => {
    try {
      const formData = new FormData();
      formData.append(`JobCode`, jobcode);
      formData.append(`FullName`, profileData.FullName);
      formData.append(`Phone`, profileData.Phone.toString());
      formData.append(`Email`, profileData.Email);
      formData.append(`ResumeFile`, profileData.Resume);
      formData.append(`NoticePeriod`, profileData.NoticePeriod);
      formData.append(`NoticePeriodUnit`, profileData.NoticePeriodUnit.name);
      formData.append(`LocationID`, Number(profileData.Location.id));
      if (
        profileData.Vendor !== "" &&
        profileData.Vendor.id !== "0" &&
        role === "PMG"
      )
        formData.append(`VendorID`, Number(profileData.Vendor.id));
      formData.append(`Experience`, profileData.Experience);
      formData.append(`RelevantExperience`, profileData.RelevantExperience);
      formData.append(`ExperienceUnit`, profileData.ExperienceUnit.name);
      formData.append(`RateCard`, Number(profileData.RateCard));
      if (postProfile.Skills != null)
        formData.append(`Skills`, profileData.Skills.join(", "));

      const res = await postProfile(formData);
      if (res?.isSuccess) {
        toast.current.show({
          severity: "success",
          summary: "Profile added successfully!",
          life: 3000,
        });
        await fetchProfiles();
        if (role === "Vendor") navigate("/");
        return "Success";
      } else {
        const errMessage = `Failed to add this profile! ${
          res?.errorMessages ? res.errorMessages : ""
        }`;
        toast.current.show({
          severity: "error",
          summary: errMessage,
          life: 3000,
        });
        return -1;
      }
    } catch (err) {
      toast.current.show({
        severity: "error",
        summary: "Something went wrong!",
        life: 3000,
      });
      return -1;
    }
  };
  const handleDelete = async (applicationcode) => {
    try {
      const res = await deleteProfile(applicationcode);
      if (res?.isSuccess) {
        toast.current.show({
          severity: "success",
          summary: "Profile deleted successfully!",
          life: 2000,
        });
        await fetchProfiles();
      } else {
        const errMessage = `Failed to delete this profile! ${
          res?.errorMessages ? res.errorMessages : ""
        }`;
        toast.current.show({
          severity: "error",
          summary: errMessage,
          life: 2000,
        });
      }
    } catch (err) {
      toast.current.show({
        severity: "error",
        summary: "Something went wrong!",
        life: 2000,
      });
    }
  };
  const CardHeader = () => {
    return (
      <span className="text-muted">
        Add Profile For - <strong className="jobName">{jobcode}</strong>
      </span>
    );
  };
  return (
    <Dialog
      visible={isVisible}
      modal
      header={CardHeader}
      maximizable
      style={{ width: "80vw" }}
      onHide={() => {
        setIsVisible(false);
      }}
    >
      <Toast ref={toast} position="top-right" />
      <div className="p-0">
        <AddProfileForm
          onSubmit={handleAdd}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
          jobcode={jobcode}
        />
        <div className="row h-100">
          <div className="col-sm-12 col-xl-12">
            <TempTable profiles={profiles} onDelete={handleDelete} />
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default AddProfile;
