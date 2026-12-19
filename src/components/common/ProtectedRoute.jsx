
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { authStorage } from "../../utils/authStorage";

export default function ProtectedRoute({ guestOnly = false }) {
  const location = useLocation();
  const isAuthenticated = authStorage.isAuthenticated();

  if (guestOnly && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (!guestOnly && !isAuthenticated) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
