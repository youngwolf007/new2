// FormWrapper.js
import React, { useEffect, useRef, useState } from "react";
import { Formik, Form, useFormikContext } from "formik";
import ActionButtons from "./ActionButtons";
import { components } from "../../utils/componentMapper"

import { buildInitialValues, detectCollectionFromSchema, renameFilesWithEntryId } from "../../utils/fileUtils";
import { buildPartialValidationSchema, buildValidationSchema } from "../../utils/schemaBuilder";
import { CheckCircleFill, ClockFill, XCircleFill } from 'react-bootstrap-icons';
import { v4 as uuidv4 } from 'uuid';

export default function FormWrapper({
  formName,
  formUID,
  formConfig,
  mode = "fill",
  readOnly = false,
  onSubmit,
  onFinalSubmit,
  onUpdate,
  onSkip,
  onAccept,
  onReject,
  onCancel,
  onFetchFormData,
  scrollToNextForm,
  isActive = false,
  submitting = false,
  onFileView,
  onFileDownload,
  longscroll = false,
  showToast,
  submissionIssues = [],
  declarationLocked = false,
})
{
  const formRef = useRef(null);

  const Component = components[formName];
  const [formInitialValues, setFormInitialValues] = useState(null);
  const [formStatus, setFormStatus] = useState(formConfig?.status);
  const [formRemarks, setFormRemarks] = useState(formConfig?.remarks);
  const isDeclarationForm = formName === "Declaration";
  const isCollection = Component?.isCollection || false;
  const collectionField = Component?.collectionField || null;

  const fieldSchema = isDeclarationForm ? Component.getFieldSchema(submissionIssues) : Component.getFieldSchema(formConfig);
  const validationSchema = buildValidationSchema(fieldSchema, mode);
  const partialSchema = isCollection? buildPartialValidationSchema(validationSchema) : validationSchema;
  
  // Determine if form should be read-only
  const isFormReadOnly = (readOnly || (mode === "view" || mode === "review") || formConfig?.status==='accepted');
 
  const effectiveReadOnly = isFormReadOnly || (isDeclarationForm && declarationLocked);
  // Status indicator helper function
  const getStatusIndicator = (status) => {
    switch (status) {
      case 'accepted':
        return (
          <div className='d-flex align-items-center'>
            <div className="edu-status edu-status-verified">
              <CheckCircleFill className="me-1" />
              <span>Accepted</span>
            </div>
          </div>
        );
      case 'pending':
        return (
          <div className='d-flex align-items-center'>
            <div className="edu-status edu-status-pending">
              <ClockFill className="me-1" />
              <span>Pending</span>
            </div>
          </div>
        );
      case 'rejected':
        return (
          <div className='d-flex align-items-center'>
            <div className="edu-status edu-status-rejected">
              <XCircleFill className="me-1" />
              <span>Rejected</span>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  
  // Use buildInitialValues for proper initialization
  const defaultValues = Component?.getInitialValues(formConfig) || {}; // Get initial values from component
  const initialFormValues = buildInitialValues(formConfig, defaultValues, mode, isCollection, collectionField);
    // Function to refresh form data after collection updates
  const refreshFormData = async () => {
    if (onFetchFormData && typeof onFetchFormData === 'function') {
      try {
        const freshFormConfig = await onFetchFormData(formName, formUID);
        if (freshFormConfig) {
          const freshInitialValues = buildInitialValues(freshFormConfig, defaultValues, mode, isCollection, collectionField);
         
          setFormInitialValues(freshInitialValues);
          setFormStatus(freshFormConfig.status);
          setFormRemarks(freshFormConfig.remarks);
        }
      } catch (error) {
        console.error('Error refreshing form data:', error);
        showToast?.('warn', 'Refresh failed', 'Could not refresh form data. Please reload the page if data seems outdated.');
      }
    }
  };
  const createFormData = (mode, values={}, Documents=[], RemovedFiles=[] )=>{
      if(Documents!=[] && !(Documents instanceof File) && !(Array.isArray(Documents) && Documents.every(doc=> doc instanceof File))){
        throw new Error('Documents incorrect');
      }
      // Convert Formik values into FormData
      const formData = new FormData();
      formData.append('FormUID',formUID);
      formData.append("data", JSON.stringify(values));
      if(mode==="fill" || mode==="update"){
        // Documents
        if (Array.isArray(Documents)){
          Documents.forEach(doc => {
            if (doc instanceof File) formData.append("Documents", doc);
        });
        } else if (Documents instanceof File) {
          formData.append("Documents", Documents);
        }
      }
      if(mode==="update"){
        (RemovedFiles || [])
          .filter(name => name !== null && name !== undefined)
          .forEach(name => formData.append("RemovedFiles", String(name)));
      }
      return formData;
  }
  const handleSubmit = async (values) => {
    try {
      // Manual validation using Yup
      const { Documents, RemovedFiles, existingFiles, ...OtherValues } = await validationSchema.validate(values, { abortEarly: false });
      
      console.log("Validated Values:", OtherValues);
      console.log("Documents:", Documents);
      console.log("RemovedFiles:", RemovedFiles);
      console.log("Is Collection:", isCollection, "Collection Field:", collectionField);
      
      // For collection forms, files are already uploaded on add/edit
      // So we skip file collection and only send JsonData
      let allDocuments = Documents || [];
      
      if (!isCollection) {
        // For non-collection forms, handle files normally
        if(mode==="fill"){
          // For fill mode, create FormData with jsonData and Documents
          const data = createFormData(mode,OtherValues, allDocuments);
          await onSubmit?.(formName, data);
        } else if(mode==="update"){
          // For update mode, create FormData with jsonData, Documents (new files), and RemovedFiles
          const data = createFormData(mode,OtherValues, allDocuments,RemovedFiles);
          
          await onSubmit?.(formName, data);
        }
      } else {
        if(mode==="fill"){
          // For fill mode, create FormData with jsonData and Documents
          const data = createFormData(mode,OtherValues, allDocuments);
          await onSubmit?.(formName, data);
        }else if(mode==="update"){
          // For update mode, create FormData with jsonData, Documents (new files), and RemovedFiles
          const data = createFormData(mode,OtherValues, allDocuments,RemovedFiles);      
          await onSubmit?.(formName, data);
        }
      }
      
      // Show success message
      //showToast?.('success', 'Form submitted successfully!', 'Your form has been saved.');
      
      await refreshFormData();
      // Scroll to next form after a short delay to allow UI updates
      // setTimeout(() => {
      //   scrollToNextForm?.();
      // }, 100);
      
    }catch (err) {
      if (err.inner) {
        const formErrors = {};
        err.inner.forEach((error) => {
          formErrors[error.path] = error.message;
        });
       const firstErrorMessage = err.inner[0]?.message || 'Please check the form for errors.'; 
        // Show validation errors
        showToast?.('error', 'Validation failed', firstErrorMessage);
      }else{
        // Error handling (handled in parent component)
        console.error('Update failed:', err.message || 'An error occurred while updating the form.');
        showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
      }
    }finally{
      //await refreshFormData(); // Refresh after submission or failure
    }
  };

  const handleFinalSubmit = async (values) => {
    try {
      // Manual validation using Yup
      const { DeclarationAgreed,DeclarationDate} = await validationSchema.validate(values, { abortEarly: false });
      const data = createFormData('fill',{DeclarationAgreed,DeclarationDate});

      if(!!declarationLocked){
        showToast?.('error', 'Declaration is locked!', "You cannot submit this form now! Please check the form for pending or rejected items.");
        return;
      }
      await onFinalSubmit(formName, data);
      await refreshFormData();
      // Scroll to next form after a short delay to allow UI updates
      // setTimeout(() => {
      //   scrollToNextForm?.();
      // }, 100);
      
    }catch (err) {
      if (err.inner) {
        const formErrors = {};
        err.inner.forEach((error) => {
          formErrors[error.path] = error.message;
        });
       const firstErrorMessage = err.inner[0]?.message || 'Please check the form for errors.'; 
        // Show validation errors
        showToast?.('error', 'Validation failed', firstErrorMessage);
      }else{
        // Error handling (handled in parent component)
        console.error('Update failed:', err.message || 'An error occurred while updating the form.');
        showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
      }
    }finally{
      //await refreshFormData(); // Refresh after submission or failure
    }
  };
  const handleUpdate = async (values) => {
    try {
      // Manual validation using Yup
      const { Documents, RemovedFiles, existingFiles, ...OtherValues } = await partialSchema.validate(values, { abortEarly: false });  
      console.log("Validated Values:", OtherValues);
      console.log("Documents:", Documents);
      console.log("RemovedFiles:", RemovedFiles);
      console.log("Is Collection:", isCollection, "Collection Field:", collectionField);
      let allDocuments = Documents || [];
      let removeditems = RemovedFiles || [];
      const data = createFormData(mode,OtherValues, allDocuments,removeditems);
      await onUpdate?.(formName, data,true);
      await refreshFormData();
      // Show success message
      //showToast?.('success', 'Form updated successfully!', 'Your form has been updated.');
    } catch (err) {
      if (err.inner) {
        const formErrors = {};
        err.inner.forEach((error) => {
          formErrors[error.path] = error.message;
        });
       const firstErrorMessage = err.inner[0]?.message || 'Please check the form for errors.'; 
        // Show validation errors
        showToast?.('error', 'Validation failed', firstErrorMessage);
      }else{
        // Error handling (handled in parent component)
        console.error('Update failed:', err.message || 'An error occurred while updating the form.');
        showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
      }
    }
    finally{
      //await refreshFormData();
    }
  };
  const handleSkip = () => {
    onSkip?.();
    // Scroll to next form after a short delay
    // setTimeout(() => {
    //   scrollToNextForm?.();
    // }, 100);
    
    //showToast?.('info', 'Form skipped', 'This form has been marked as skipped.');
  };

  const handleCancel = async () => {
    try{
      await onCancel?.(formUID);
      await refreshFormData();
    }
    catch(err){
      //console.error('Update failed:', err.message || 'An error occurred while updating the form.');
      showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
    }
    //showToast?.('info', 'Form cancelled', 'Changes have been discarded.');
  };

  const handleAccept = async (values) => {
    try{
      const {decision, remarks } = await validationSchema.validate(values, { abortEarly: false });
//      if(decision==='accept'){// && formStatus!=='accepted'){
        await onAccept(remarks);
        await refreshFormData();
      // }
      // else{
      //   showToast?.('error','Failed', 'Cannot accept already accepted form!'); 
      // }
    }catch(err){
      if (err.inner) {
        const formErrors = {};
        err.inner.forEach((error) => {
          formErrors[error.path] = error.message;
        });
       const firstErrorMessage = err.inner[0]?.message || 'Please check the form for errors.'; 
        // Show validation errors
        showToast?.('error', 'Validation failed', firstErrorMessage);
      }else{
        // Error handling (handled in parent component)
        console.error('Update failed:', err.message || 'An error occurred while updating the form.');
        showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
      }
    }finally{
      //await refreshFormData(); // Refresh after submission or failure
    } 
    //showToast?.('success', 'Form approved', 'This form has been approved.');
  };

  const handleReject = async (values) => {
    try{
      const { decision, remarks } = await validationSchema.validate(values, { abortEarly: false });
//      if(decision==='reject' ){//&& formStatus!=='rejected'){
        await onReject(remarks);
        await refreshFormData();
      // }
      // else{
      //   showToast?.('error','Failed', 'Cannot reject already rejected form!'); 
      // }
    }catch(err){
      if (err.inner) {
        const formErrors = {};
        err.inner.forEach((error) => {
          formErrors[error.path] = error.message;
        });
       const firstErrorMessage = err.inner[0]?.message || 'Please check the form for errors.'; 
        // Show validation errors
        showToast?.('error', 'Validation failed', firstErrorMessage);
      }else{
        // Error handling (handled in parent component)
        console.error('Update failed:', err.message || 'An error occurred while updating the form.');
        showToast?.('error', 'Update failed', err.message || 'An error occurred while updating the form.');
      }
    }finally{
      //await refreshFormData(); // Refresh after submission or failure
    }
    //showToast?.('warn', 'Form rejected', remarks || 'This form has been rejected.');
  };

  // File handling functions
  const handleFileView = (filename) => {
    // Pass file viewing request to parent component
    if (typeof onFileView === 'function') {
      onFileView({ formName, formUID, filename });
    }
  };

  const handleFileDownload = (filename) => {
    // Pass file download request to parent component
    if (typeof onFileDownload === 'function') {
      onFileDownload({ formName, formUID, filename });
    }
  };
  // Determine status-based CSS class from formConfig
  const getStatusClass = () => {
    const status =  formStatus; //formConfig?.status;
    if (status === "accepted") return "form-wrapper-verified";
    if (status === "rejected") return "form-wrapper-rejected";
    return "";
  };

  // Centralized collection modal submit logic
  const handleCollectionModalSubmit = async (
    formData,
    documents = [],
    removedFiles = [],
    editingIndex = null,
    currentValues,
    setFieldValue,
    dataTransformer = null
  ) => {
    try {
      if (!collectionField || !isCollection) return;
      const currentCollection = currentValues[collectionField] || [];
      if (editingIndex !== null) {
        // Update existing entry
        const updatedCollection = [...currentCollection];
        const existingEntry = currentCollection[editingIndex];
        const entryId = existingEntry.EntryId; // Use existing entry ID
        
        // Separate new files from existing files

        const newFiles = renameFilesWithEntryId(documents,entryId);
        // Clean formData by removing documents property to avoid duplication
        updatedCollection[editingIndex] = {
          ...formData
        };
        
        // Call Update API with only new files
        if (mode === 'fill' || mode === 'update') {
          // Transform data if transformer provided
          let transformedData = updatedCollection;
          if (dataTransformer && typeof dataTransformer === 'function') {
            transformedData = dataTransformer(updatedCollection);
          } else {
            transformedData = { [collectionField]: updatedCollection };
          }
          
          const updatedValues = {
            //...currentValues,
              ...transformedData,
              Documents: newFiles,
            RemovedFiles: removedFiles
          };
          await handleUpdate(updatedValues);
        }
        
        setFieldValue(collectionField, updatedCollection);
        
        // Refresh form data after successful update
        //await refreshFormData();
      } else {
        // Add new entry - generate unique ID
        const entryId = uuidv4();
        
        // Attach entryId to files
        const filesWithEntryId = renameFilesWithEntryId(documents,entryId);
        const newCollection = [
          ...currentCollection,
          {
            ...formData,
            EntryId: entryId,
            //isModified: false
          }
        ];
                
        
        
        // Call Update API with new entry and files
        if (mode === 'fill' || mode === 'update') {
  // Transform data if transformer provided
          let transformedData = newCollection;
          if (dataTransformer && typeof dataTransformer === 'function') {
            transformedData = dataTransformer(newCollection);
          } else {
            transformedData = { [collectionField]: newCollection };
          }
          
          const updatedValues = {
            ...transformedData,
            Documents: filesWithEntryId,
            RemovedFiles: []
          };
          await handleUpdate(updatedValues);
        }
        
        setFieldValue(collectionField, newCollection);
        
        // Refresh form data after successful add
        // await refreshFormData();
      }
      
      return { success: true };
    } catch (error) {
      console.error(`Error saving ${collectionField} entry:`, error);
      showToast?.('error', 'Save failed', `Failed to save ${collectionField} entry. Please try again.`);
      throw error;
    }
  };

  // Centralized collection delete logic
const handleCollectionDelete = async (
    entryId,
    currentValues,
    setFieldValue,
    dataTransformer = null,
    confirmMessage = 'Are you sure you want to delete this entry?'
  ) => {
    // const confirmed = window.confirm(confirmMessage);
    // if (!confirmed) return;
    
  try {
    if (!collectionField || !isCollection) return;
      const collection = currentValues[collectionField] || [];
      const entryToDelete = collection.find(entry => entry.entryId === entryId);
      
      if (!entryToDelete) {
        console.error(`Entry with ID ${entryId} not found in ${collectionField}`);
        showToast?.('error', 'Delete failed', 'Entry not found.');
        return;
      }
      
      // Collect existing files (from server) to remove
      const existingFiles= currentValues['existingFiles'] || {};
      const RemovedFiles= currentValues['RemovedFiles'] || [];

      // Prepare RemovedFiles array for deletion
      const finalRemovedFiles = [...RemovedFiles,...existingFiles[entryId]];
      

      // Remove from local state using entryId filter
      const updatedCollection = collection.filter(entry => entry.entryId !== entryId); 
      setFieldValue(collectionField, updatedCollection);
      setFieldValue('existingFiles',  existingFiles.filter(entry => entry.entryId !== entryId));
      setFieldValue('RemovedFiles', finalRemovedFiles);
    } catch (error) {
      console.error(`Error deleting ${collectionField} entry:`, error);
      showToast?.('error', 'Delete failed', 'Failed to delete entry. Please try again.');
    }
  };


      // Initialize form values state
  useEffect(() => {
    if (!formInitialValues) {
      setFormInitialValues(initialFormValues);
    }
  }, [initialFormValues, formInitialValues]);
        // Initialize form values state
  useEffect(() => {
    setFormStatus(formConfig?.status);
    setFormRemarks(formConfig?.remarks);
  }, [formConfig]);

    if (!Component) {
        return (
            <div
                ref={formRef}
                className={`form-wrapper compact-form ${isActive ? "active" : ""}`}
            >
                <div className="text-red-500">No form component found for {formName}</div>
            </div>
        );
    }
  return (
    <div 
      ref={formRef} 
      className={`form-wrapper compact-form ${isActive ? "active" : ""} ${effectiveReadOnly ? "form-wrapper-readonly" : ""} ${getStatusClass()}`} 
    >  
      <Formik
        initialValues={formInitialValues || initialFormValues}
        validationSchema={validationSchema}
        context={{submissionIssues}}
        onSubmit={handleSubmit}
        validateOnChange
        validateOnBlur
        enableReinitialize={true}
      >
        {({ values,isSubmitting, isValid, errors, touched, resetForm }) => {
          return (
            <Form>
              <div className="mb-3 d-flex justify-content-between align-items-start">
                <div>
                  {formConfig.title && (
                    <h6 className="form-section-title mb-1">{formConfig.title}</h6>
                  )}
                  {formConfig.description && (
                    <p className="text-muted small mb-2">{formConfig.description}</p>
                  )}
                </div>
                {effectiveReadOnly && formStatus && (
                  <div className="ms-3">
                    {getStatusIndicator(formStatus)}
                  </div>
                )}
              </div>
              {/* {isDeclarationForm && declarationLocked && (
                <div className="alert alert-info mb-3">
                  Please complete and submit all other forms before filling the declaration.
                </div>
              )} */}
              <Component
                readOnly={readOnly}
                formConfig={formConfig}
                mode={mode}
                values={values}
                errors={errors}
                touched={touched}
                onFileView={handleFileView}
                onFileDownload={handleFileDownload}
                onCollectionModalSubmit={!!isCollection ? handleCollectionModalSubmit : undefined}
                onCollectionDelete={!!isCollection ? handleCollectionDelete : undefined}
                submissionIssues={submissionIssues}
                declarationLocked={declarationLocked}
              />
              <div 
                className="mt-3"
                style={{
                  flexDirection: window.innerWidth < 768 ? 'column' : 'row',
                  justifyContent: 'flex-end'
                }}
              >
                <div>
                {formRemarks && (
                  <p className="text-muted mb-2"><b>Remarks:</b> {formRemarks}</p>
                )}

                </div>
                <ActionButtons
                  mode={mode}
                  isOptional={formConfig.isOptional ?? false}
                  onSkip={handleSkip}
                  onAccept={async ()=> await handleAccept(values)}
                  onReject={async ()=>await handleReject(values)}
                  onCancel={mode === 'update' ? handleCancel : undefined}
                  isSubmitting={isSubmitting || submitting}
                  isValid={isValid}
                  resetForm={resetForm}
                  isDisabled={isFormReadOnly ? mode!=='review' : false}
                  isDeclaration={isDeclarationForm}
                  onFinalSubmit={async ()=> await handleFinalSubmit(values)}
                  status={formStatus}
                />
              </div>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}