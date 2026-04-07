/**
 * @file Router legacy residual: redirige cualquier ruta legacy a la entrada Next.
 */
import { Navigate, Route, Routes } from "react-router-dom";
import { ROUTE_PATHS } from "./routes/routePaths";

function LegacyRuntimeResidualRouter() {
  return (
    <Routes>
      <Route path="*" element={<Navigate to={ROUTE_PATHS.home} replace />} />
    </Routes>
  );
}

export default function AppRouter() {
  return <LegacyRuntimeResidualRouter />;
}
