import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
};

export const dashBoardSlice = createSlice({
  name: "dashBoard",
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload;
    },
  },
});

export const { setProducts } = dashBoardSlice.actions;

export default dashBoardSlice.reducer;
