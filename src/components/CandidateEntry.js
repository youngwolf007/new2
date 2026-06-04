import React, { useState, useEffect } from 'react';
import PIFormRenderer from './PIForm/PIFormRenderer';
import { useSearchParams } from 'react-router-dom';
import { saveForm } from '../utils/mockApi';
import { GetFormDataInfo, GetFormInfo, SaveForm, UpdateForm, DeleteForm, getFile, GetSubformDataInfo, DeclareAndSubmit } from '../services/piForm/piFormService';
import { GetCandidate } from '../services/HR/CandidateService';

export default function CandidateEntry() {
  const [canData, setCanData] = useState({});
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    getInitialData();

  }, [])
  const getInitialData = async () => {
    setLoading(true);
    var data = await GetCandidate();
    console.log(data);
    setCanData(data);
    setLoading(false);

  }
  
  // Comprehensive mock data for forms
  const fetchFormData = async () => {
    try {
      //await new Promise(resolve => setTimeout(resolve, 300));
      const offerType2 = calculateOfferType();
      var res = await GetFormDataInfo(offerType2); 
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to load form data';
        throw new Error( msg);
      }
      return res.result;
    } catch (error) {
      console.error('Error fetching form data:', error);
      throw new Error('Failed to load form data');
    }
  };

    // Comprehensive mock data for forms
  const fetchSubformData = async (formName,formUID) => {
    try {
      var res = await GetSubformDataInfo(formName,formUID);
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to load form data';
        throw new Error( msg);
      }
      return res.result;
    } catch (error) {
      console.error('Error fetching form data:', error);
      throw new Error('Failed to load form data');
    }
  };
  const calculateOfferType = () => {
    if(!canData?.weight || canData?.weight===0 || canData?.weight===1)return 'PreOffer';
    else if (canData?.weight === 2) return 'PostOffer';
  }
  const handleFormSave = async(formName,formdata,temp=false)=>{
    try{
      const res = await SaveForm(formName,formdata,temp);
      //console.log("Save response:", res);
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to save form data';
        throw new Error( msg);
      }
      return res.result;
    }catch (error) {
      console.error('Error fetching form data:', error);
      throw new Error('Failed to save form data');
    }   
  };

  const handleDeclarationAndSubmit = async (formName, formdata) => {
    try{
      const res = await DeclareAndSubmit(formName,formdata);
      //console.log("Save response:", res);
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to save form data';
        throw new Error( msg);
      }
      return res.result;
    }catch (error) {
      console.error('Error fetching form data:', error);
      throw new Error('Failed to save form data');
    }    
  };

  const handleFormUpdate = async(formName, formdata,temp=false)=>{
    try{
      const res = await UpdateForm(formName, formdata,temp);
      //console.log("Save response:", res);
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to update form data';
        throw new Error( msg);
      }
      return res.result;
    }catch (error) {
      console.error('Error updating form data:', error);
      throw new Error('Failed to update form data');
    }
  };

  const handleFormCancel = async(formUID)=>{
    try{
      const res = await DeleteForm(formUID);
      //console.log("Save response:", res);
      if(!res || !res.isSuccess){
        var msg = res?.errorMessages || 'Failed to cancel changes';
        throw new Error( msg);
      }
      return res.result;
    }catch (error) {
      console.error('Error canceling form changes:', error);
      throw new Error('Failed to cancel changes');
    }
  };

// Method to load files - will be passed as onFetchFile prop to PIFormRenderer
const loadFile = async (formName, formUID, filename) => {
  try {
    const url = await getFile(formName, formUID, filename);
    return url;
  } catch (error) {
    console.error("Error loading file:", error);
    // Return null to indicate failure
    return null;
  }
};

  const handleFormSkip = (sectionUID, formUID) => {
    console.log('Form skipped:', { sectionUID, formUID });
    
    // // Update status map
    // setStatusMap(prev => ({
    //   ...prev,
    //   [sectionUID]: {
    //     ...prev[sectionUID],
    //     [formUID]: "skipped"
    //   }
    // }));
  };

  const handleFormApprove = (sectionUID, formUID) => {
    console.log('Form approved:', { sectionUID, formUID });
    
    // // Update status map
    // setStatusMap(prev => ({
    //   ...prev,
    //   [sectionUID]: {
    //     ...prev[sectionUID],
    //     [formUID]: "approved"
    //   }
    // }));
  };

  const handleFormReject = (sectionUID, formUID, reason) => {
    console.log('Form rejected:', { sectionUID, formUID, reason });
  };
  const lockStatus = ['In-Progress', 'Accepted'];
  const isLocked = lockStatus.some(s => s.toLowerCase() === canData?.status?.toLowerCase());
  const initialMode = canData?.status?.toLowerCase() === 'initiated' ? 'update' : 'view';
if (loading)return<></>

  return (
    <PIFormRenderer
      onFetchFormData={fetchFormData}
      onFetchFile={loadFile}
      role={"candidate"}
      onSaveForm={handleFormSave}
      onUpdateForm={handleFormUpdate}
      onCancelForm={handleFormCancel}
      onFormSkip={handleFormSkip}
      onFormApprove={handleFormApprove}
      onFormReject={handleFormReject}
      onFetchSubFormData={fetchSubformData}
      longscroll={false}
      employee={canData}
      onFinalSubmit={handleDeclarationAndSubmit}
      initialFilter={'none'}
      disableFilterChange={true}
      disableModeChange={isLocked}
      initialMode={initialMode}
    />
  );
}