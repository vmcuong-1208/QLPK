import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";
import { AdminPage } from "@/pages/Admin/AdminPage";
import { DashboardPage } from "@/pages/Dashboard/DashboardPage";
import { LoginPage } from "@/pages/Login/LoginPage";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRouter() {
  const { isAuthenticated, user } = useAuthStore();
  const homePath = user?.role === "admin" ? "/admin" : "/";

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to={homePath} replace /> : <LoginPage />
          }
        />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/"
            element={
              user?.role === "admin" ? (
                <Navigate to="/admin" replace />
              ) : (
                <DashboardPage />
              )
            }
          />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
