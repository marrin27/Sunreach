import React from "react";
import { createRoot } from "react-dom/client";
import "./shared/styles/index.css";
import reportWebVitals from "./reportWebVitals";
import BrowserAppRoot from "./app/BrowserAppRoot";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserAppRoot />
  </React.StrictMode>,
);

reportWebVitals();
