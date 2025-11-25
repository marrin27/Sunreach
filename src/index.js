import React from "react";
import { createRoot } from "react-dom/client";
import "./shared/styles/index.css";
import App from "./app/App";
import reportWebVitals from "./reportWebVitals";
import Providers from "./app/providers";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <Providers>
      <App />
    </Providers>
  </React.StrictMode>,
);

reportWebVitals();
