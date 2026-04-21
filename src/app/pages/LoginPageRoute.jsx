/**
 * @file Ruta de aplicación para LoginPage.
 */
import { useLocation, useNavigate } from "react-router-dom";
import LoginPage from "../../interfaces/Login";
import { useUiStore } from "../state/uiStore";

export default function LoginPageRoute() {
  const { setIsAuthenticated } = useUiStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = () => {
    setIsAuthenticated(true);
    navigate(location.state?.from?.pathname ?? "/home", { replace: true });
  };

  return <LoginPage onLogin={handleLogin} />;
}
