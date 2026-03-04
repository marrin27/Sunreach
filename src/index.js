import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./shared/styles/index.css";
import AppRoutes from "./app/App";
import reportWebVitals from "./reportWebVitals";
import Providers from "./app/providers";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Providers>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  </React.StrictMode>,
);

reportWebVitals();
