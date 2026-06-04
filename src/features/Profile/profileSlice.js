import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
};

export const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload;
    },
  },
});

export const { setProducts } = profileSlice.actions;

export default profileSlice.reducer;
