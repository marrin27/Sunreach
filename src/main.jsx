import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppProviders from "@/application/AppProviders";
import AuthSessionRouter from "@/application/auth/AuthSessionRouter";

// FontAwesome Free is bundled locally (no CDN) so icons work offline. The app only
// uses the fa-solid and fa-regular styles; fontawesome.min.css holds the shared
// fa-* rules and the other two files declare the @font-face for each style.

import "@fortawesome/fontawesome-free/css/fontawesome.min.css"
import "@fortawesome/fontawesome-free/css/solid.min.css"
import "@fortawesome/fontawesome-free/css/regular.min.css"

import "@/styles/globals.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppProviders>
        <AuthSessionRouter />
      </AppProviders>
    </BrowserRouter>
  </React.StrictMode>
);
