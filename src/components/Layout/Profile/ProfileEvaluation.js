import React, { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { Toast } from "primereact/toast";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { GetEvaluationDropdown } from "../../../services/profile/profileServices";
import {
  Evaluation,
  PMProfileEvaluation,
} from "../../../services/profile/profileServices";
import { GetRemark } from "../../../utils/profileRemarkMapper";
import { InputTextarea } from "primereact/inputtextarea";

const ProfileEvaluation = ({
  selectedRow,
  setVisible,
  setReRenderKey,
  setSelectedRow,
}) => {
  const role = useSelector((state) => state.auth.currentRole);
  const toast = useRef(null);

  const [statusId, setStatusId] = useState(null);
  const [options, setOptions] = useState([]);
  const [remark, setRemark] = useState(null);
  const [message, setMessage] = useState("");
  const [remarkPlaceholder, setRemarkPlaceholder] = useState("Remarks");
  const [interviewDate, setInterviewDate] = useState(null);
  const [interviewTime, setInterviewTime] = useState(null);
  const [remarkCharCount, setRemarkCharCount] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Status list
    GetEvaluationDropdown(selectedRow?.weight).then((res) => {
      if (res?.isSuccess) {
        setOptions(res?.result);
      } else {
        setMessage(res?.errorMessages);
      }
    });
  }, []);

  // Update character count when remark changes
  useEffect(() => {
    setRemarkCharCount(remark ? remark.length : 0);
  }, [remark]);

  // Check if the current status requires date/time pickers
  const requiresDateTimePicker = statusId && statusId.id && [5, 6, 7].includes(Number(statusId.id));

  // Format date and time for remark when both are selected
  useEffect(() => {
    if (requiresDateTimePicker && interviewDate && interviewTime) {
      // Format date as DD/MM/YYYY
      const formattedDate = `${String(interviewDate?.getDate()).padStart(2, '0')}/${String(interviewDate?.getMonth() + 1).padStart(2, '0')}/${interviewDate?.getFullYear()}`;
      
      // Format time as HH:MM (24-hour format)
      const formattedTime = `${String(interviewTime?.getHours()).padStart(2, '0')}:${String(interviewTime?.getMinutes()).padStart(2, '0')}`;
      
      const scheduleRemark = `${statusId.title} on ${formattedDate} at ${formattedTime}`;
      
      // Ensure the remark doesn't exceed 300 characters
      setRemark(scheduleRemark.length <= 300 ? scheduleRemark : scheduleRemark.substring(0, 300));
    } else if (requiresDateTimePicker && (!interviewDate || !interviewTime)) {
      setRemark("");
    }
  }, [interviewDate, interviewTime, requiresDateTimePicker]);

  const handelSubmit = async () => {
    setIsSubmitting(true);
    const allowedCharsRegex = /^[a-zA-Z0-9@&()+_/\-:,'".\s]+$/;
    //validation
    if (statusId == null || statusId.id == 0) {
      toast.current.show({
        severity: "info",
        detail: "Please select status.",
        life: 3000,
      });
      setIsSubmitting(false);
      return;
    }
    // Check remark length
    if (remark== "" || remark==null) {
      toast.current.show({
        severity: "info",
        detail: "Please enter Remark.",
        life: 3000,
      });

      setIsSubmitting(false);
      return;
    }
    if (remark && remark.length > 300) {
      toast.current.show({
        severity: "info",
        detail: "Remarks cannot exceed 300 characters.",
        life: 3000,
      });

      setIsSubmitting(false);
      return;
    }
    if (/<script.*?>.*?<\/script>/gi.test(remark) || /&lt;script.*?&gt.*?&lt;\/script&gt/gi.test(remark)) {
      toast.current.show({
        severity: "info",
        summary: "Error",
        detail: "Potentially harmful content detected in Remarks!",
        life: 3000,
      });
      setIsSubmitting(false);
      return;
    }
    if (!allowedCharsRegex.test(remark.trim()))
    {
      toast.current.show({
        severity: "info",
        summary: "Error",
        detail: "Only (@&._-/:) special char. are allowed in Department Name",
        life: 3000,
      });
      setIsSubmitting(false);
      return;
    }
    // Additional validation for date/time pickers
    if (requiresDateTimePicker && (!interviewDate || !interviewTime)) {
      toast.current.show({
        severity: "info",
        detail: "Please select both date and time for the interview.",
        life: 3000,
      });

      setIsSubmitting(false);
      return;
    }

    // Validate that interview is not scheduled in the past
    if (requiresDateTimePicker && interviewDate && interviewTime) {
      // Combine date and time for comparison
      const scheduledDateTime = new Date(
        interviewDate?.getFullYear(),
        interviewDate?.getMonth(),
        interviewDate?.getDate(),
        interviewTime?.getHours(),
        interviewTime?.getMinutes()
      );
      
      const currentDateTime = new Date();
      
      // Compare with current time (with a small buffer for network delays)
      if (scheduledDateTime < currentDateTime) {
        toast.current.show({
          severity: "info",
          detail: "Interview cannot be scheduled in the past. Please select a future date and time.",
          life: 5000,
        });

        setIsSubmitting(false);
        return;
      }
    }

    let res;
    if (role === "PMG") {
      res = await Evaluation({
        jobApplicationCode: selectedRow?.jobApplicationCode,
        jobCode: selectedRow?.jobCode,
        EvaluationStatusID: statusId?.id,
        Remark: remark,
      });
    } else if (role === "PM") {
      res = await PMProfileEvaluation({
        jobApplicationCode: selectedRow?.jobApplicationCode,
        jobCode: selectedRow?.jobCode,
        pmEvaluationStatusID: statusId?.id,
        pmRemark: remark,
      });
    } else if (role === "HR") {
      res = await Evaluation({
        jobApplicationCode: selectedRow?.jobApplicationCode,
        jobCode: selectedRow?.jobCode,
        EvaluationStatusID: statusId?.id,
        Remark: remark,
      });
    }
    if (res?.isSuccess) {
      toast.current.show({
        severity: "success",
        detail: res?.result,
        life: 3000,
      });

      setTimeout(() => {
        setReRenderKey((prev) => !prev);
        handelClose();
      }, 3000);
    }else if (res === null)
    {
       toast.current.show({
        severity: "error",
        detail: "Invalid Request",
        life: 3000,
      });
      setIsSubmitting(false);

    }
    else {
      toast.current.show({
        severity: "error",
        detail: res?.errorMessages,
        life: 3000,
      });
      setIsSubmitting(false);
    }
  };

  const handelClose = () => {
    setStatusId({});
    setRemark(null);
    setRemarkCharCount(0);
    setInterviewDate(null);
    setInterviewTime(null);
    setVisible(false);
    setSelectedRow(null);
  };

  return (
    <>
      <Toast ref={toast} position="top-right" />
      {options.length > 0 ? (
        <div className="row">
          <div className="col-12 mb-2">
            <label className="form-label">*Select Status</label>
            <Dropdown
              value={statusId}
              onChange={(e) => {
                setStatusId(e.target.value);
                setRemarkPlaceholder(GetRemark(e.target.value.id));
                // Reset date/time when status changes
                setInterviewDate(null);
                setInterviewTime(null);
              }}
              options={options}
              optionLabel="title"
              placeholder="Select Status"
            />
          </div>
          
          {/* Date and Time Pickers for specific status IDs */}
          {requiresDateTimePicker && (
            <div className="col-12 mb-2">
              <div className="row">
                <div className="col-md-6 mb-2">
                  <label className="form-label">Interview Date</label>
                  <Calendar
                    id="interview-date"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.value)}
                    dateFormat="dd/mm/yy"
                    placeholder="Select Date"
                    className="w-100"
                    minDate={new Date()}
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <label className="form-label">Interview Time</label>
                  <Calendar
                    id="interview-time"
                    value={interviewTime}
                    onChange={(e) => setInterviewTime(e.value)}
                    timeOnly
                    hourFormat="24"
                    placeholder="Select Time"
                    className="w-100"
                  />
                </div>
              </div>
            </div>
          )}
          
          <div className="col-12 mb-2">
            <InputTextarea
              value={remark}
              onChange={(e) => {
                // Limit to 300 characters
                if (e.target.value.length <= 300) {
                  setRemark(e.target.value);
                  setRemarkCharCount(e.target.value.length);
                }
              }}
              className="col-12 mb-2"
              placeholder={remarkPlaceholder}
              autoResize
              disabled={requiresDateTimePicker} // Disable manual editing when date/time pickers are shown
            />
            {!requiresDateTimePicker && (
              <div className="text-end">
                <small>{remarkCharCount}/300 characters</small>
              </div>
            )}
          </div>
          <div className="col-12 text-end">
            <button
              type="submit"
              className="btn  border rounded-1 m-2"
              onClick={handelClose}
              disabled={isSubmitting}
            >
              close
            </button>
            <button
              type="submit"
              className="btn btn-dark rounded-1"
              onClick={handelSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <i
                  className="pi pi-spin pi-spinner"
                  style={{ fontSize: "1rem" }}
                ></i>
              ) : (
                "submit"
              )}
            </button>
          </div>
        </div>
      ) : (
        <h10 className="text-danger">*{message}</h10>
      )}
    </>
  );
};

export default ProfileEvaluation;
