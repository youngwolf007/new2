import { createSlice } from "@reduxjs/toolkit";
import { removeData } from "jquery";
const profileInitialState = {
    FullName: "",
    Phone:"",
    Email: "",
    Location: {},
    Experience: "",
    RelevantExperience: "",
    ExperienceUnit: "",
    NoticePeriod: "",
    NoticePeriodUnit: "",
    RateCard: "",
    Skills: "",
    Resume: null,
  };
const initialState = {
    profiles: [],
    //profileInitialState,
};
export const addprofileSlice = createSlice({
    name: "profiles",
    initialState,
    reducers: {
        addProfile: (state,action)=>{
            state.profiles.push(action.payload);
        },
        removeProfile: (state,action)=>{
            state.profiles = state.profiles.splice(action.payload,1);
        },
        updateProfile: (state,action)=>{
            const {index, profile} = action.payload;
            if(state.profiles[index]){
                state.profiles[index]={...profile}
            }
        },
        // setProfileData: (state, action) => {
        //      
        //     state.FullName = action.payload.FullName;
        //     state.Phone = action.payload.Phone;
        //     state.Email = action.payload.Email;
        //     state.Location = action.payload.Location;
        //     state.Experience = action.payload.Experience;
        //     state.RelevantExperience = action.payload.RelevantExperience;
        //     state.ExperienceUnit = action.payload.ExperienceUnit;
        //     state.NoticePeriod = action.payload.NoticePeriod;
        //     state.NoticePeriodUnit = action.payload.NoticePeriodUnit;
        //     state.RateCard = action.payload.RateCard;
        //     state.Skills = action.payload.Skills;
        //     state.Resume = action.payload.Resume;
        // },
    },
});
export const { addProfile,removeProfile,updateProfile } = addprofileSlice.actions;

export default addprofileSlice.reducer;