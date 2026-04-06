import React from "react";
import { createRoot } from "react-dom/client";
import "./shared/styles/index.css";
import reportWebVitals from "./reportWebVitals";
import AppRoot from "./app/AppRoot";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <AppRoot />
  </React.StrictMode>,
);

reportWebVitals();
