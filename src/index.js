import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.js";
import "./innerAssets/theme.css";
import App from "./App";
import "primeicons/primeicons.css";
import { PrimeReactProvider } from "primereact/api";
import "primereact/resources/primereact.css";
import { persistor, store } from "./store/store";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

// Global error handling for uncaught runtime errors
window.onerror = function (message, source, lineno, colno, error) {
 
  console.error('🛑 Global runtime error caught:');
  console.error('Message:', message);
  console.error('Source:', source);
  console.error('Line:', lineno);
  console.error('Column:', colno);
  console.error('Error object:', error);
    if (error.message?.includes('Loading chunk')) {
    console.error('first time error show');
    window.location.reload();
  }

  //sendErrorToService({ type: 'runtime', message, source, lineno, colno, error });
};

// Global error handling for unhandled promise rejections
window.onunhandledrejection = function (event) {
  console.error('🛑 Unhandled promise rejection:', event.reason);
  if (event.message?.includes('Loading chunk')) {
    console.error('first time error show');
    window.location.reload();
  }
  //sendErrorToService({ type: 'promise', reason: event.reason });
};
const root = ReactDOM.createRoot(document.getElementById("root"));
const value={
  ripple: true,
}
root.render(
  // <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PrimeReactProvider value={value}>
          <App />
        </PrimeReactProvider>
      </PersistGate>
    </Provider>
  // </React.StrictMode>
);
