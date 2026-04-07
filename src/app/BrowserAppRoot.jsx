"use client";

import { BrowserRouter } from "react-router-dom";
import AppShell from "./AppShell";

export default function BrowserAppRoot() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
