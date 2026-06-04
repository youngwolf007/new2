import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    JobList: []
}

export const vendorDashBoardSlice = createSlice({
    name: "vendorDashboard",
    initialState,
    reducers: {
        setJobs: (state, action) => {
            state.JobList = action.payload
        }
    }
})

export const { setJobs } = vendorDashBoardSlice.actions;
export default vendorDashBoardSlice.reducer;