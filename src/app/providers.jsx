import { BrowserRouter } from "react-router-dom";
// Si usas React Query, Redux, ThemeProvider, etc., añádelos aquí.

export default function Providers({ children }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}
