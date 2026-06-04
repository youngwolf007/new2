import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  products: [],
  rowJobId: 0,
  vendorList: [],
};

export const myTaskSlice = createSlice({
  name: "myTask",
  initialState,
  reducers: {
    setProducts: (state, action) => {
      state.products = action.payload;
    },
    setRowJobId: (state, action) => {
      state.rowJobId = action.payload;
    },
    setVendorList: (state, action) => {
      state.vendorList = action.payload;
    },
  },
});

export const { setProducts, setRowJobId, setVendorList } = myTaskSlice.actions;

export default myTaskSlice.reducer;
