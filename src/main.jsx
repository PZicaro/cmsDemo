import "./mocks/mockFetch";

import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";

import { ToastProvider } from "./context/ToastContext";
import AppRoutes from "./routes/AppRoutes";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      <AppRoutes />
    </ToastProvider>
  </React.StrictMode>
);