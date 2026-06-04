import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedRole: null,
};

const roleSlice = createSlice({
  name: "role",
  initialState,
  reducers: {
    setSelectedRole: (state, action) => {
      state.selectedRole = action.payload.role;
    },
  },
});

export const { setSelectedRole } = roleSlice.actions;
export default roleSlice.reducer;
