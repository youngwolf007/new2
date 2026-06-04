import React, { useEffect } from "react";
import * as Yup from "yup";
import { FastField, ErrorMessage, useFormikContext } from "formik";
import { InfoCircleFill } from "react-bootstrap-icons";

const getStatusBadge = (status) => {
  switch(status) {
    case 'completed':
      return <span className="badge bg-success ms-2">✓ Completed</span>;
    case 'rejected':
      return <span className="badge bg-danger ms-2">⨯ Rejected</span>;
    default:
      return <span className="badge bg-warning text-dark ms-2">⨯ Pending</span>;
  }
};
const Declaration = ({ 
    readOnly,
    formConfig,
    submissionIssues=[],
    declarationLocked=false,
 }) => {
  const { values, setFieldValue } = useFormikContext();
  const allComplete = submissionIssues.length === 0;
  // Auto-fill date with current date if empty
  useEffect(() => {
    if (!readOnly) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const isoDate = `${yyyy}-${mm}-${dd}`;
      setFieldValue("DeclarationDate", isoDate, false);
    }
  }, [values.DeclarationDate, setFieldValue]);

  const declarationText =
    "I certify that the foregoing information is correct and to the best of my knowledge and belief and nothing has been concealed. If upon investigation, any of this information is found to be incomplete or inaccurate, I understand that I will be subject to dismissal at any time during my employment.";

  if (readOnly) {
    return (
      <div className="compact-form" style={{ width: "100%" }}>
        <h6
          className="fw-bold mb-3 d-flex align-items-center"
          style={{ color: "#495057" }}
        >
          <InfoCircleFill
            className="me-2"
            size={20}
            style={{ color: "#17a2b8" }}
          />
          Declaration
        </h6>

        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">Date :</label>
              <span className="ms-4"> {values.DeclarationDate ? new Date(values.DeclarationDate).toISOString().split('T')[0] : ""}</span>
            </div>
            {/* <div className="col-12 col-md-3">
              <div className="text-dark py-1">
               
              </div>
            </div> */}
          </div>
        </div>

        <div className="mb-3">
          <p className="small mb-2" style={{ whiteSpace: "pre-wrap" }}>
            {declarationText}
          </p>
        </div>

        <div className="mb-3">
          <div className="row align-items-center">
            <div className="col-12 col-md-3">
              <label className="form-label fw-semibold mb-0">
                Agreed
              </label>
              <span className="ms-4">{values.DeclarationAgreed === true ? "Yes" : "No"}</span>
            </div>
            {/* <div className="col-12 col-md-3">
              <div className="text-dark py-1">
                
              </div>
            </div> */}
          </div>
        </div>
      </div>
    );
  }

    // if (!allComplete && !!declarationLocked) {
    //     return (
    //     <div className="compact-form" style={{ width: "100%" }}>
    //       <div className="alert alert-warning">
    //         <h6
    //             className="fw-bold mb-3 d-flex align-items-center"
    //             // style={{ color: "#495057" }}
    //         >
    //         <InfoCircleFill
    //             className="text-warning me-2"
    //             size={20}
    //             //style={{ color: "#ffc107" }}
    //         />
    //             {/* <InfoCircleFill
    //             className="me-2"
    //             size={20}
    //             style={{ color: "#17a2b8" }}
    //             /> */}
    //             Incomplete Forms
    //         </h6>
    //         <p>Please complete or fix the following forms before final submission:</p>
    //         <ul className="mb-0">
    //             {submissionIssues.map(form => (
    //                 <li key={form.formUID || form.title} className="d-flex justify-content-between align-items-center text-danger small mt-1">
    //                     <span>{form.title || form.formName}</span>
    //                     {getStatusBadge(form.status === "pending submission" ? "pending" : form.status)}
    //                 </li>
    //             ))}
    //         </ul>
    //       </div>          
    //     </div>
    //     );
    // }

  return (
    <div className="compact-form" style={{ width: "100%" }}>
      {!allComplete && !!declarationLocked ? (
        <div className="alert alert-warning">
            <h6
                className="fw-bold mb-3 d-flex align-items-center"
                // style={{ color: "#495057" }}
            >
            <InfoCircleFill
                className="text-warning me-2"
                size={20}
                //style={{ color: "#ffc107" }}
            />
                {/* <InfoCircleFill
                className="me-2"
                size={20}
                style={{ color: "#17a2b8" }}
                /> */}
                Incomplete Forms
            </h6>
            <p>Please complete or fix the following forms before final submission:</p>
            <ul className="mb-0">
                {submissionIssues.map(form => (
                    <li key={form.formUID || form.title} className="d-flex justify-content-between align-items-center text-danger small mt-1">
                        <span>{form.title || form.formName}</span>
                        {getStatusBadge(form.status === "pending submission" ? "pending" : form.status)}
                    </li>
                ))}
            </ul>
        </div>          
      ) : (
              <h6
        className="fw-bold mb-3 d-flex align-items-center"
        style={{ color: "#495057" }}
      >
        <InfoCircleFill
          className="me-2"
          size={20}
          style={{ color: "#17a2b8" }}
        />
        Declaration
      </h6>
      )}


      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-3">
            <label htmlFor="declarationDate" className="form-label fw-semibold mb-0">
              Date :
            </label>
            <span className="ms-4"> {values.DeclarationDate ? new Date(values.DeclarationDate).toISOString().split('T')[0] : ""}</span>
             <ErrorMessage
              name="DeclarationDate"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
          {/* <div className="col-12 col-md-3">
            <div className="text-dark py-1">
             
            </div>
           
          </div> */}
        </div>
      </div>

      <div className="mb-3">
        <p className="small mb-2" style={{ whiteSpace: "pre-wrap" }}>
          {declarationText}
        </p>
      </div>

      <div className="mb-3">
        <div className="row align-items-center">
          <div className="col-12 col-md-6">
            <div className="col-md-6">
            <FastField name="DeclarationAgreed">
              {({ field, form }) => (
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="declarationAgreed"
                    name={field.name}
                    className="form-check-input"
                    checked={field.value === true}
                    onChange={(e) => {
                      form.setFieldValue(field.name, e.target.checked);
                    }}
                    />
                     <span> <label className="form-label fw-semibold mb-0">
                      I agree to the above declaration
                    </label></span>
               
                  </div>
                  
              )}
              </FastField>
             
              </div>
            
          </div>
        
        </div>
        <div className="row">
          <div className="d-none d-md-block col-md-3"></div>
          <div className="col-12 col-md-3">
            <ErrorMessage
              name="DeclarationAgreed"
              component="div"
              className="text-danger small mt-1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

Declaration.getFieldSchema = (submissionIssues) => {
  const blockingIssues = submissionIssues.filter(
    (issue) =>
      !issue ||
      issue.status === "pending submission" ||
      issue.status === "rejected" ||
      !issue.status
  );
 // Run blocking issues test first so it short-circuits before other field checks
  const fieldSchema = Yup.object()
    .test(
      "submission-issues-blocking",
      "Please resolve all pending or rejected forms before submitting the declaration.",
      function () {
        if (blockingIssues.length === 0) return true;

        // Build a short summary of blocking issues
        const details = blockingIssues
          .map((issue, index) => {
            if (!issue) return `Issue ${index + 1}`;
            const title = issue.title || issue.formName || `Issue ${index + 1}`;
            const status = issue.status || "unknown";
            return `${title} (${status})`;
          })
          .join(", ");

        const baseMessage =
          "Please resolve all pending or rejected forms before submitting the declaration.";
        const fullMessage = details ? `${baseMessage} Issues: ${details}` : baseMessage;

        // Attach the error to the checkbox so user sees where to act
        return this.createError({
          path: "DeclarationAgreed",
          message: fullMessage,
        });
      }
    )
    .shape({
      DeclarationAgreed: Yup.boolean()
        .oneOf([true], "You must agree to the declaration to proceed"),
      DeclarationDate: Yup.date()
        .typeError("Date must be a valid date")
        .required("Date is required")
        .max(new Date(), "Date cannot be in the future"),
    });


  return fieldSchema;
};


Declaration.getInitialValues = () => {
  return {
    DeclarationAgreed: false,
    DeclarationDate: "",
  };
};

export default Declaration;