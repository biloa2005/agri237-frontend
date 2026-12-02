import { useState } from "react";
import { Navigate } from "react-router-dom";
import { LoginForm } from "./LoginForm.js";
import { RegisterForm } from "./RegisterForm.js";
import { useAuth, getRedirectPathByRole } from "../../context/AuthContext.js";

export function AuthPage() {
  const { user, isLoading } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");

  if (!isLoading && user) {
    return <Navigate to={getRedirectPathByRole(user.role)} replace />;
  }

  return mode === "login" ? (
    <LoginForm onSwitchToRegister={() => setMode("register")} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setMode("login")} />
  );
}
