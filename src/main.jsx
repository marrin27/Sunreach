import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import AppProviders from "@/application/AppProviders";
import AuthSessionRouter from "@/application/auth/AuthSessionRouter";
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
