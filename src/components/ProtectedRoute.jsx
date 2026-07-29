import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
  const {
    initializing,
    isAuthenticated,
  } = useAuth();

  if (initializing) {
    return (
      <div className="full-page-loading">
        <div className="loading-spinner" />

        <p>Checking your admin session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;