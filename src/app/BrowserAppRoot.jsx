"use client";

import { BrowserRouter } from "react-router-dom";
import AppRouter from "./AppRouter";

export default function BrowserAppRoot() {
  return (
    <BrowserRouter basename="/legacy">
      <AppRouter />
    </BrowserRouter>
  );
}
