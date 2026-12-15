import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { LoginForm } from "./LoginForm.js";
import { RegisterForm } from "./RegisterForm.js";
import { useAuth, getPostAuthPath } from "../../context/AuthContext.js";

export function AuthPage() {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");

  if (!isLoading && user) {
    return <Navigate to={getPostAuthPath(location.state, user.role)} replace />;
  }

  return mode === "login" ? (
    <LoginForm onSwitchToRegister={() => setMode("register")} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setMode("login")} />
  );
}
