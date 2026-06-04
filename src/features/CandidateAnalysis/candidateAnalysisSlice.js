import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  totalCandidates: 0,
  totalAnalysis: 0,
  totalAnalysisDB: 0,
  inProgress: 0,
  completed: 0,
  failed: 0,
  bestSuitable: 0,
};

export const candidateAnalysisSlice = createSlice({
  name: "candidateAnalysis",
  initialState,
  reducers: {
    setTotalCandidates: (state, action) => {
      state.totalCandidates = action.payload;
    },
    setTotalAnalysis: (state, action) => {
      state.totalAnalysis = action.payload;
    },

    setTotalAnalysisDB: (state, action) => {
      state.totalAnalysisDB = action.payload;
    },

    setInProgress: (state, action) => {
      state.inProgress = state.totalAnalysis - state.completed - state.failed;
    },
    setcompleted: (state, action) => {
      state.completed = state.completed + 1;
    },
    setFailed: (state, action) => {
      state.failed = state.failed + 1;
    },
    setBestSuitable: (state, action) => {
      state.bestSuitable = state.bestSuitable + 1;
    },
    setBestSuitableValue: (state, action) => {
      state.bestSuitable = action.payload;
    },
    setToInitialState: (state, action) => {
      //console.log("called");
      state.totalCandidates = 0;
      state.totalAnalysis = 0;
      state.totalAnalysisDB = 0;
      state.inProgress = 0;
      state.completed = 0;
      state.failed = 0;
      state.bestSuitable = 0;
    },
  },
});

export const {
  setTotalCandidates,
  setInProgress,
  setcompleted,
  setFailed,
  setBestSuitable,
  setToInitialState,
  setBestSuitableValue,
  setTotalAnalysis,
  setTotalAnalysisDB,
} = candidateAnalysisSlice.actions;

export default candidateAnalysisSlice.reducer;
