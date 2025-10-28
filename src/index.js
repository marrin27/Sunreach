import React from "react";
import { createRoot } from "react-dom/client";
import "./shared/styles/index.css";
import App from "./app/App";
import reportWebVitals from "./reportWebVitals";
import { initializeScrollbarCompensation } from "./shared/utils/scrollbarCompensation";

initializeScrollbarCompensation();

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
