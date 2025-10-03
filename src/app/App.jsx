import { useEffect, useState } from "react";
import HomePage from "../interfaces/Home";
import LoginPage from "../interfaces/Login";

function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || sessionStorage.getItem("token");
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getStoredToken()));

  useEffect(() => {
    function handleStorage() {
      setIsAuthenticated(Boolean(getStoredToken()));
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  if (isAuthenticated) {
    return (
      <HomePage
        onLogout={() => {
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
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
