import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedFile: null,
  viewerOpen: false,
};

const piFormSlice = createSlice({
  name: 'piForm',
  initialState,
  reducers: {
    setSelectedFile: (state, action) => {
      state.selectedFile = action.payload;
    },
    setViewerOpen: (state, action) => {
      state.viewerOpen = action.payload;
    },
    closeFileViewer: (state) => {
      state.selectedFile = null;
      state.viewerOpen = false;
    }
  },
});

export const { setSelectedFile, setViewerOpen, closeFileViewer } = piFormSlice.actions;

export default piFormSlice.reducer;