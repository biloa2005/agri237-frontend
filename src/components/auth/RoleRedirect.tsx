import { Navigate } from "react-router-dom";
import { useAuth, getRedirectPathByRole } from "../../context/AuthContext.js";

export function RoleRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/app" replace />;
  }

  return <Navigate to={getRedirectPathByRole(user.role)} replace />;
}