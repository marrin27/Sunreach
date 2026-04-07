"use client";

import { BrowserRouter } from "react-router-dom";
import AppRouter from "./AppRouter";
import AppProviders from "./AppProviders";

export default function AppRoot() {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AppProviders>
  );
}
