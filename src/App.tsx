// src/App.tsx
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.js";
import { AuthPage } from "./pages/auth/AuthPage.js";
import { GoogleAuthCallback } from "./pages/auth/GoogleAuthCallback.js";
import { ProtectedRoute } from "./components/auth/ProtectedRoute.js";
import { RoleRedirect } from "./components/auth/RoleRedirect.js";
import { DashboardUserPage } from "./pages/app/DashboardUserPage.js";
import { DashboardAdminPage } from "./pages/admin/DashboardAdminPage.js";
import { MarketplacePage } from "./pages/app/MarketplacePage.js";
import { FinancesPage } from "./pages/app/FinancesPage.js";
import { MessagesPage } from "./pages/app/MessagesPage.js";
import { AssistantPage } from "./pages/app/AssistantPage.js";
import { HealthPage } from "./pages/app/HealthPage.js";
import { PublishProductPage } from "./pages/app/PublishProductPage.js";
import { ProductDetailPage } from "./pages/app/ProductDetailPage.js";
import { PasswordResetPage } from "./pages/auth/PasswordResetPage.js";
import { Toaster } from "react-hot-toast";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<RoleRedirect />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/mot-de-passe-oublie" element={<PasswordResetPage />} />
          <Route path="/password-reset" element={<PasswordResetPage />} />
          <Route path="/auth/callback" element={<GoogleAuthCallback />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
                <DashboardUserPage />
              </ProtectedRoute>
            }
          >
            <Route index element={<MarketplacePage />} />
            <Route path="finances" element={<FinancesPage />} />
            <Route path="sante" element={<HealthPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="assistant" element={<AssistantPage />} />
            <Route path="annonces/new" element={<PublishProductPage />} />
            <Route path="annonces/:id" element={<ProductDetailPage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardAdminPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            success: { duration: 3200 },
            error: { duration: 5500 },
            style: {
              maxWidth: "calc(100vw - 24px)",
              border: "1px solid #dce5da",
              borderRadius: "10px",
              background: "#fff",
              color: "#1d382b",
              fontSize: "13px",
              boxShadow: "0 12px 32px #14251d20",
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;