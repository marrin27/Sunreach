"use client";

import AppRouter from "./AppRouter";
import AppProviders from "./AppProviders";

export default function AppShell() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
