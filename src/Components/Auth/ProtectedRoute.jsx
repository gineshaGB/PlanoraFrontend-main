import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const location = useLocation();

  // ✅ If not logged in → redirect based on role path
  if (!token) {
    if (location.pathname.startsWith("/students"))
      return <Navigate to="/students/login" replace />;
    else return <Navigate to="/admin/login" replace />;
  }

  // ✅ If logged in but wrong role → block access
  if (requiredRole && user.role !== requiredRole) {
    // optional: redirect each role to its home
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "student") return <Navigate to="/students" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
