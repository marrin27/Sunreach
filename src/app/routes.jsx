import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppShell from "../components/layout/AppShell";

const LoginPage = lazy(() => import("../interfaces/Login"));

export default function AppRoutes() {
  return (
    <AppShell>
      <Suspense fallback={<div className="page-loading">Cargando…</div>}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<div style={{ padding: 24 }}>404</div>} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}
