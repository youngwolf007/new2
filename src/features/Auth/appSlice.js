import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isReady : true,
};

const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    setAppReady: (state, action) => {
      state.isReady = action.payload;
    },
  },
});

export const { setAppReady } = appSlice.actions;
export default appSlice.reducer;
