import React, { useState, useEffect } from 'react';
import PIFormRenderer from './PIForm/PIFormRenderer';
import { useSearchParams } from 'react-router-dom';
import { reviewForm } from '../utils/mockApi';
import { GetFormDataInfo, GetFormInfo, SaveForm, VerifyForm } from '../services/piForm/piFormService';
export default function ReviewerEntry() {
  const [searchParams] = useSearchParams();
  const mode = 'view' //searchParams.get('mode') || 'view'; // view, review
  const role = 'hr'; // HR role for reviewer
  const [sectionsData, setSectionsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [statusMap, setStatusMap] = useState({});



    const fetchFormData = async () => {
      try {
        //await new Promise(resolve => setTimeout(resolve, 300));
        var abc = await GetFormDataInfo('PreOffer'); // This will call the actual API service method which calls the backend endpoint with type PreOffer. The response will contain all the form configurations along with their data. So we can directly return it here instead of creating mock data. We just need to make sure that the backend returns proper structure as expected by frontend components. Also note that there's an issue with how we're handling the response - we're returning both the config and data but our component expects only the config part. Let me fix that. Actually let's see what exactly comes back from GetFormDataInfo. It seems like it might already have everything needed so we don't even need to create mock data anymore! Just calling GetFormDataInfo once and returning its result
       // await GetFormInfo('PreOffer');
        console.log(abc);
        return abc;
      return [
        {
          "sectionUID": "identity-section",
          "sectionName": "IdentityProof",
          "title": "Identity Proof",
          "description": "Please provide your identity documents",
          "sequence": 1,
          "subForms": [
            {
              "formUID": "pan-form",
              "sequence": 1,
              "formName": "PanDetails",
              "title": "PAN Details",
              "description": "Permanent Account Number details",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "AppliedFor": false,
                "PanNumber": "ABCDE1234F"
              },
              "documents": "pan_card.pdf",
              "status": "pending",
              "remarks": null
            },
            {
              "formUID": "aadhar-form",
              "sequence": 2,
              "formName": "AdharDetails",
              "title": "Aadhaar Details",
              "description": "Aadhaar card information",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "AppliedFor": false,
                "AdharNumber": "123456789012"
              },
              "documents": "aadhaar_card.pdf",
              "status": "accepted",
              "remarks": "Document verified successfully"
            },
            {
              "formUID": "passport-form",
              "sequence": 3,
              "formName": "PassportDetails",
              "title": "Passport Details",
              "description": "Passport information",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "HasPassport": true,
                "PassportNumber": "M1234567",
                "IssueDate": "2018-05-20",
                "ExpiryDate": "2028-05-19"
              },
              "documents": "passport_front.pdf,passport_back.pdf",
              "status": "pending",
              "remarks": null
            }
          ]
        },
        {
          "sectionUID": "personal-information-section",
          "sectionName": "PersonalInformation",
          "title": "Personal Information",
          "description": "Complete personal and family information",
          "sequence": 2,
          "subForms": [
            {
              "formUID": "applicant-details-form",
              "sequence": 1,
              "formName": "ApplicantDetails",
              "title": "Applicant Details",
              "description": "Your basic personal details and information",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "fullName": "John Michael Doe",
                "gender": "Male",
                "dob": "1990-01-15",
                "placeOfBirth": "Mumbai",
                "religion": "Hindu",
                "nationality": "Indian",
                "bloodGroup": "O+",
                "hobbies": "Reading, Photography, Swimming"
              },
              "documents": "photo.jpg",
              "status": "accepted",
              "remarks": "All details verified"
            },
            {
              "formUID": "resident-details-form",
              "sequence": 2,
              "formName": "ResidentDetails",
              "title": "Resident Details",
              "description": "Present and permanent address information",
              "isOptional": false,
              "isDocRequired": false,
              "allowedDocTypes": "",
              "maxDocCount": 0,
              "maxDocSizeInKB": 0,
              "JsonData": {
                "PresentAddress": {
                  "FlatNo": "101",
                  "AddressLine1": "123 Main Street",
                  "AddressLine2": "Andheri West",
                  "Landmark": "Near Railway Station",
                  "City": "Mumbai",
                  "State": "Maharashtra",
                  "PinCode": "400001",
                  "Country": "India",
                  "ResidingSinceMonth": "January",
                  "ResidingSinceYear": "2020"
                },
                "PermanentAddress": {
                  "FlatNo": "25",
                  "AddressLine1": "456 Park Avenue",
                  "AddressLine2": "Kothrud",
                  "Landmark": "Near City Mall",
                  "City": "Pune",
                  "State": "Maharashtra",
                  "PinCode": "411001",
                  "Country": "India",
                  "ResidingSinceMonth": "March",
                  "ResidingSinceYear": "1990"
                }
              },
              "documents": null,
              "status": "pending",
              "remarks": null
            },
            {
              "formUID": "family-details-form",
              "sequence": 3,
              "formName": "FamilyDetails",
              "title": "Family Details",
              "description": "Family members and marital status information",
              "isOptional": false,
              "isDocRequired": false,
              "allowedDocTypes": "",
              "maxDocCount": 0,
              "maxDocSizeInKB": 0,
              "JsonData": {
                "MaritalStatus": "Married",
                "MarriageDate": "2015-06-20",
                "FamilyMembers": [
                  { "Relation": "Father", "Name": "Robert Doe", "isRequired": true },
                  { "Relation": "Mother", "Name": "Mary Doe", "isRequired": true },
                  { "Relation": "Spouse", "Name": "Jane Doe", "isRequired": true }
                ]
              },
              "documents": null,
              "status": "pending",
              "remarks": null
            },
            {
              "formUID": "contact-details-form",
              "sequence": 4,
              "formName": "ContactDetails",
              "title": "Contact Details",
              "description": "Contact information and emergency contacts",
              "isOptional": false,
              "isDocRequired": false,
              "allowedDocTypes": "",
              "maxDocCount": 0,
              "maxDocSizeInKB": 0,
              "JsonData": {
                "mobileNumber": "9876543210",
                "homePhone": "9876543211",
                "emailAddress": "john.doe@example.com",
                "emergencyContactName": "Jane Doe",
                "emergencyContactRelationship": "Spouse",
                "emergencyContactMobile": "9876543212"
              },
              "documents": null,
              "status": "accepted",
              "remarks": "Contact details verified"
            },
            {
              "formUID": "other-details-form",
              "sequence": 5,
              "formName": "OtherDetails",
              "title": "Other Details",
              "description": "Additional information and declarations",
              "isOptional": false,
              "isDocRequired": false,
              "allowedDocTypes": "",
              "maxDocCount": 0,
              "maxDocSizeInKB": 0,
              "JsonData": {
                "IsPhysicallyChallenged": false,
                "PhysicallyChallengedDetails": null,
                "IsInterviewedBefore": false,
                "InterviewedBeforeWhen": null,
                "HasRelativeInCompany": false,
                "RelativeName": null,
                "RelativeCompanyId": null,
                "NoticePeriod": "2 Months",
                "HasCriminalProceedings": false,
                "CriminalProceedingsDetails": null
              },
              "documents": null,
              "status": "pending",
              "remarks": null
            }
          ]
        },
        {
          "sectionUID": "employment-section",
          "sectionName": "EmploymentDetails",
          "title": "Employment Details",
          "description": "Your employment and work experience",
          "sequence": 3,
          "subForms": [
            {
              "formUID": "employment-form",
              "sequence": 1,
              "formName": "EmploymentDetails",
              "title": "Employment Information",
              "description": "Current and previous employment details",
              "isOptional": true,
              "isDocRequired": false,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "employmentHistory": [
                  {
                    "employer": "Tech Solutions Ltd",
                    "position": "Senior Software Engineer",
                    "startDate": "2015-06-01",
                    "endDate": "",
                    "isCurrentEmployer": true,
                    "reference1": {
                      "fullName": "Michael Smith",
                      "designation": "Engineering Manager",
                      "contactNumber": "9876543230",
                      "email": "michael.smith@techsolutions.com",
                      "relationship": "Manager"
                    },
                    "reference2": {
                      "fullName": "Sarah Johnson",
                      "designation": "HR Manager",
                      "contactNumber": "9876543231",
                      "email": "sarah.j@techsolutions.com",
                      "relationship": "HR"
                    }
                  }
                ]
              },
              "documents": null,
              "status": "pending",
              "remarks": null
            },
            {
              "formUID": "last-employment-form",
              "sequence": 2,
              "formName": "LastEmploymentDetails",
              "title": "Last Employment Details",
              "description": "Previous employer details and references",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "WasPreviouslyEmployed": true,
                "LastEmployer": {
                  "EntryId": "emp-001",
                  "Employer": "Digital Innovations Pvt Ltd",
                  "Position": "Software Engineer",
                  "StartDate": "2012-07-15",
                  "IsCurrentEmployer": false,
                  "EndDate": "2015-05-31",
                  "Reference1": {
                    "FullName": "Sarah Johnson",
                    "Designation": "Project Manager",
                    "Relationship": "Manager",
                    "ContactNumber": "9876543220",
                    "Email": "sarah.johnson@digitalinnovations.com"
                  },
                  "Reference2": {
                    "FullName": "David Brown",
                    "Designation": "HR Head",
                    "Relationship": "HR",
                    "ContactNumber": "9876543221",
                    "Email": "david.brown@digitalinnovations.com"
                  }
                }
              },
              "documents": "relieving_letter.pdf,experience_certificate.pdf",
              "status": "rejected",
              "remarks": "Relieving letter date mismatch, please resubmit"
            }
          ]
        },
        {
          "sectionUID": "salary-proof-section",
          "sectionName": "SalaryProof",
          "title": "Salary Proof",
          "description": "Salary and compensation verification documents",
          "sequence": 4,
          "subForms": [
            {
              "formUID": "salary-slips-form",
              "sequence": 1,
              "formName": "SalarySlipsUpload",
              "title": "Salary Slips Upload",
              "description": "Upload your last 3 salary slips",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "salarySlips": []
              },
              "documents": "salary_slip_oct_2024.pdf,salary_slip_sep_2024.pdf,salary_slip_aug_2024.pdf",
              "status": "accepted",
              "remarks": "Salary slips verified"
            },
            {
              "formUID": "variable-pay-form",
              "sequence": 2,
              "formName": "VariablePayDetails",
              "title": "Proof of Variable Pay",
              "description": "Variable pay, bonus, or cash incentive documentation",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "IsVariablePay": true,
                "VariablePayoutPeriod": "Quarterly"
              },
              "documents": "variable_pay_statement.pdf,bonus_letter.pdf",
              "status": "pending",
              "remarks": null
            },
            {
              "formUID": "stock-equity-form",
              "sequence": 3,
              "formName": "StockEquityDetails",
              "title": "Stock/Equity Proof",
              "description": "Stock, RSUs, or stock options documentation",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "IsStockEquityHolder": true,
                "EquityTypeBrokerage": "Stock Options"
              },
              "documents": "stock_grant_letter.pdf,equity_statement.pdf",
              "status": "pending",
              "remarks": null
            }
          ]
        },
        {
          "sectionUID": "educational-details-section",
          "sectionName": "EducationDetails",
          "title": "Education Details",
          "description": "Academic qualifications and educational background",
          "sequence": 5,
          "subForms": [
            {
              "formUID": "educational-details-form",
              "sequence": 1,
              "formName": "EducationDetails",
              "title": "Education Details",
              "description": "Your academic qualifications and educational certificates",
              "isOptional": false,
              "isDocRequired": true,
              "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
              "maxDocCount": 1,
              "maxDocSizeInKB": 5000,
              "JsonData": {
                "degree": "Bachelor of Technology",
                "college": "Mumbai University",
                "fieldOfStudy": "Computer Science",
                "fullTime": "Yes",
                "startDate": "2008-07-01",
                "completedDate": "2012-05-31",
                "isPursuing": false,
                "degreeReceived": true,
                "yearOfReceipt": "2012",
                "percentage": "85.5"
              },
              "documents": "degree_certificate.pdf,marksheets.pdf,certifications.pdf",
              "status": "accepted",
              "remarks": "Educational documents verified successfully"
            }
          ]
        }
      ];
      } catch (error) {
        console.error('Error fetching form data:', error);
        throw new Error('Failed to load form data');
      }
    };
  // const handleFormAccept = async(formName,formUID,remarks)=>{
  //   const res = await VerifyForm(formName,data);
  //   console.log("Save response:", res);
  //   return res;    
  // };
  // const handleFormReject = async(formName,formUID,remarks)=>{
  //   const res = await VerifyForm(formName,data);
  //   console.log("Save response:", res);
  //   return res;    
  // };
  const handleFormSubmit = async (sectionUID, formUID, values) => {
    // Reviewers don't submit forms, they only approve/reject
    console.log('Form submit called in reviewer mode - this should not happen');
  };

  const handleFormSkip = (sectionUID, formUID) => {
    // Reviewers don't skip forms
    console.log('Form skip called in reviewer mode - this should not happen');
  };

  const handleFormApprove = async (sectionUID, formUID) => {
    try {
      setSubmitting(true);
      
      // Find the form configuration
      const section = sectionsData.find(s => s.sectionUID === sectionUID);
      const formConfig = section?.subForms.find(f => f.formUID === formUID);
      
      if (!formConfig) {
        throw new Error('Form configuration not found');
      }
      
      // Call the mock API to approve the form
      const result = await reviewForm(
        formConfig.formName,
        formUID,
        'approve',
        { message: 'Form accepted by reviewer' }
      );
      
      if (result.success) {
        // Update status map
        setStatusMap(prev => ({
          ...prev,
          [sectionUID]: {
            ...prev[sectionUID],
            [formUID]: "accepted"
          }
        }));
        
        // Update sections data
        setSectionsData(prev => prev.map(section => {
          if (section.sectionUID === sectionUID) {
            return {
              ...section,
              subForms: section.subForms.map(form => {
                if (form.formUID === formUID) {
                  return {
                    ...form,
                    status: 'accepted',
                    remarks: 'Form accepted by reviewer'
                  };
                }
                return form;
              })
            };
          }
          return section;
        }));
        
        alert('Form accepted successfully!');
      } else {
        throw new Error(result.message || 'Form approval failed');
      }
      
    } catch (error) {
      console.error('Error approving form:', error);
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormReject = async (sectionUID, formUID, reason) => {
    try {
      setSubmitting(true);
      
      // Find the form configuration
      const section = sectionsData.find(s => s.sectionUID === sectionUID);
      const formConfig = section?.subForms.find(f => f.formUID === formUID);
      
      if (!formConfig) {
        throw new Error('Form configuration not found');
      }
      
      // Call the mock API to reject the form
      const result = await reviewForm(
        formConfig.formName,
        formUID,
        'reject',
        { message: reason }
      );
      
      if (result.success) {
        // Update status map
        setStatusMap(prev => ({
          ...prev,
          [sectionUID]: {
            ...prev[sectionUID],
            [formUID]: "rejected"
          }
        }));
        
        // Update sections data
        setSectionsData(prev => prev.map(section => {
          if (section.sectionUID === sectionUID) {
            return {
              ...section,
              subForms: section.subForms.map(form => {
                if (form.formUID === formUID) {
                  return {
                    ...form,
                    status: 'rejected',
                    remarks: reason
                  };
                }
                return form;
              })
            };
          }
          return section;
        }));
        
        alert('Form rejected successfully!');
      } else {
        throw new Error(result.message || 'Form rejection failed');
      }
      
    } catch (error) {
      console.error('Error rejecting form:', error);
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading form data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error Loading Data</p>
            <p>{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
        <PIFormRenderer
          onFetchFormData={fetchFormData}
          role={role}
          mode={mode}
          onSaveForm={()=>console.log("Save")}
          onUpdateForm={()=>console.log("update")}
          onFormSkip={handleFormSkip}
          onFormApprove={handleFormApprove}
          onFormReject={handleFormReject}
          longscroll={true}
        />
  );
}