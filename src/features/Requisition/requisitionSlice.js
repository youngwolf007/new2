import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  requestType: "",
  department: "",
  requitionTitle: "",
  project: "",
  empType: "",
  peNumber: "",
  attachment: "",
  jobRequirements: [
    {
      jobTitle: "",
      locationID: {},
      workEnvironmentID: {},
      jobShiftID: {},
      postions: "",
      minExp: {},
      maxExp: {},
      expUnit: {},
      minDuration: "",
      maxDuration: "",
      durationUnit: {},
      designation: {},
      primarySkill: [],
      secondarySkill: [],
      jd: {
        requirements: "",
        responsibilities: "",
        attachement: "",
        isPOReceived: true,
        isRFA: true,
        certification: "",
        qualification: "",
      },
    },
  ],
};

export const requisitionSlice = createSlice({
  name: "requisition",
  initialState,
  reducers: {
    setPosDetail: (state, action) => {
      state.requestType = action.payload.requestType;
      state.department = action.payload.department;
      state.requitionTitle = action.payload.requitionTitle;
      state.project = action.payload.project;
      state.empType = action.payload.empType;
      state.peNumber = action.payload.peNumber;
      state.attachment = action.payload.attachment;
    },
    setJobDetail: (state, action) => {
      state.jobRequirements[0].jobTitle = action.payload.jobTitle;
      state.jobRequirements[0].locationID = action.payload.locationID;
      state.jobRequirements[0].workEnvironmentID =
        action.payload.workEnvironmentID;
      state.jobRequirements[0].jobShiftID = action.payload.jobShiftID;
      state.jobRequirements[0].postions = action.payload.postions;
      state.jobRequirements[0].minExp = action.payload.minExp;
      state.jobRequirements[0].maxExp = action.payload.maxExp;
      state.jobRequirements[0].expUnit = action.payload.expUnit;
      state.jobRequirements[0].minDuration = action.payload.minDuration;
      state.jobRequirements[0].maxDuration = action.payload.maxDuration;
      state.jobRequirements[0].durationUnit = action.payload.durationUnit;
      state.jobRequirements[0].designation = action.payload.designation;
      state.jobRequirements[0].primarySkill = action.payload.primarySkill;
      state.jobRequirements[0].secondarySkill = action.payload.secondarySkill;
    },
    setOtherDetail: (state, action) => {
      state.jobRequirements[0].jd.requirements = action.payload.requirements;
      state.jobRequirements[0].jd.responsibilities =
        action.payload.responsibilities;
      state.jobRequirements[0].jd.attachement = action.payload.attachement;
      state.jobRequirements[0].jd.isPOReceived = action.payload.isPOReceived;
      state.jobRequirements[0].jd.isRFA = action.payload.isRFA;
      state.jobRequirements[0].jd.certification = action.payload.certification;
      state.jobRequirements[0].jd.qualification = action.payload.qualification;
    },
  },
});
export const { setPosDetail, setJobDetail, setOtherDetail } =
  requisitionSlice.actions;

export default requisitionSlice.reducer;
