import { useEffect, useState } from "react";
import HomePage from "../interfaces/Home";
import LoginPage from "../interfaces/Login";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(typeof window !== "undefined" && localStorage.getItem("token"))
  );

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  if (isAuthenticated) {
    return (
      <HomePage
        onLogout={() => {
          setIsAuthenticated(false);
        }}
      />
    );
  }

  return (
    <LoginPage
      onLogin={() => {
        setIsAuthenticated(true);
      }}
    />
  );
}
