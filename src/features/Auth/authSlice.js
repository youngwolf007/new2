import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  userId: null,
  knoxId: null,
  currentRole: null,
  roles: [],
  routes: [],
  menu: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setcurrentRole: (state, action) => {
      state.currentRole = action.payload.currentRole;
    },
    login: (state, action) => {
      state.user = action.payload.user;
      state.userId = action.payload.userId;
      state.knoxId = action.payload.KnoxId;
      state.currentRole = action.payload.currentRole;
      state.roles = action.payload.roles;
      state.routes = action.payload.routes;
      state.menu = action.payload.menu;
    },
    logout: (state) => {
      state.user = '';
      state.userId = '';
      state.knoxId = '';
      state.currentRole = '';
      state.roles = [];
      state.routes = [];
      state.menu = [];
    },
  },
});

export const { login, logout, setcurrentRole } = authSlice.actions;
export default authSlice.reducer;
