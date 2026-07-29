import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import AppIcon from "./AppIcon";
function getPageName(pathname) {
  if (
    pathname.startsWith("/users/") &&
    pathname !== "/users"
  ) {
    return "Farmer Details";
  }

  const pageNames = {
    "/": "Dashboard",
    "/dashboard": "Dashboard",
    "/treatments": "Treatments",
    "/users": "Farmers",
    "/audit-logs": "Audit Logs",
    "/add-admin": "Add Admin",
    "/settings": "Settings",
  };

  return pageNames[pathname] || "Dashboard";
}

function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { admin } = useAuth();
  const [search, setSearch] = useState("");

  const currentPage = getPageName(
    location.pathname
  );

  function handleSearch(event) {
    event.preventDefault();
    const value = search.trim().toLowerCase();

    if (value.includes("treat")) navigate("/treatments");
    else if (value.includes("farmer") || value.includes("user")) navigate("/users");
    else if (value.includes("audit") || value.includes("log")) navigate("/audit-logs");
    else if (value.includes("setting")) navigate("/settings");
    else if (value.includes("admin")) navigate("/add-admin");
    else navigate("/dashboard");
  }

  const adminInitial =
    admin?.name?.trim()?.charAt(0)?.toUpperCase() || "A";

  return (
    <header className="topbar">
      <div className="topbar-page-copy">
        <strong>{currentPage}</strong>
        <span>PlantGuard administration workspace</span>
      </div>

      <div className="topbar-actions">
        <form className="topbar-search" onSubmit={handleSearch}>
          <AppIcon name="search" size={18} />
          <input
            aria-label="Search admin console"
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dashboard"
            type="search"
            value={search}
          />
        </form>

        <button className="topbar-icon-button" type="button" aria-label="Notifications">
          <AppIcon name="bell" size={20} />
          <span className="notification-count" />
        </button>

        <button
          className="topbar-profile"
          onClick={() => navigate("/settings")}
          type="button"
        >
          <span className="topbar-avatar">{adminInitial}</span>
          <span>{admin?.name?.split(" ")[0] || "Admin"}</span>
          <AppIcon name="chevron" size={14} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
