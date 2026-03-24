import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./shared/styles/index.css";
import AppRouter from "./app/AppRouter";
import reportWebVitals from "./reportWebVitals";
import AppProviders from "./app/AppProviders";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AppProviders>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AppProviders>
  </React.StrictMode>,
);

reportWebVitals();
