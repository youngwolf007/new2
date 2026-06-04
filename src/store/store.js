import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { persistStore, persistReducer} from "redux-persist";
import storage from "redux-persist/lib/storage";
import dashBoardReducer from "../features/DashBoard/dashBoardSlice";
import myTaskReducer from "../features/MyTask/myTaskSlice";
import profileReducer from "../features/Profile/profileSlice";
import authReducer from "../features/Auth/authSlice";
import requisitionReducer from "../features/Requisition/requisitionSlice";
import addProfileReducer from "../features/AddProfile/addProfileSlice";
import candidateAnalysisReducer from "../features/CandidateAnalysis/candidateAnalysisSlice";
import vendorDashBoardReducer from "../features/Vendor/vendorDashboardSlice";
import roleReducer from "../features/Auth/roleSlice";
import appReducer from "../features/Auth/appSlice";
import piFormReducer from "../features/PIForm/piFormSlice";

const rootReducer = combineReducers({
    dashBoard: dashBoardReducer,
    myTask: myTaskReducer,
    profile: profileReducer,
    auth: authReducer,
    role: roleReducer,
    app: appReducer,
    requisition: requisitionReducer,
    jobProfile: addProfileReducer,
    candidateAnalysis: candidateAnalysisReducer,
    vendorDashboard: vendorDashBoardReducer,
    piForm: piFormReducer
});
const persistConfig = {
  key: 'root',
  storage,
  whitelist: ['auth', 'role','app']
};
const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false // required for redux-persist
    })
});

export const persistor = persistStore(store);

// export const store = configureStore({
//   reducer: {
//     dashBoard: dashBoardReducer,
//     myTask: myTaskReducer,
//     profile: profileReducer,
//     auth: authReducer,
//     role: roleReducer,
//     requisition: requisitionReducer,
//     jobProfile: addProfileReducer,
//     candidateAnalysis: candidateAnalysisReducer,
//     vendorDashboard: vendorDashBoardReducer,
//   },
// });
