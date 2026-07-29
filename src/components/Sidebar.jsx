import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import AppIcon from "./AppIcon";

const navigationItems = [
  { label: "Dashboard", path: "/dashboard", icon: "home" },
  { label: "Treatments", path: "/treatments", icon: "leaf" },
  { label: "Farmers", path: "/users", icon: "users" },
  { label: "Audit Logs", path: "/audit-logs", icon: "clipboard" },
  {
    label: "Admins",
    path: "/add-admin",
    icon: "shield",
    superAdminOnly: true,
  },
  { label: "Settings", path: "/settings", icon: "settings" },
];

function Sidebar() {
  const navigate = useNavigate();

  const {
    admin,
    isSuperAdmin,
    logout,
  } = useAuth();

  async function handleLogout() {
    await logout();
    navigate("/login", {
      replace: true,
    });
  }

  function getNavigationClass({ isActive }) {
    return isActive
      ? "sidebar-link sidebar-link-active"
      : "sidebar-link";
  }

  const adminInitial =
    admin?.name?.trim()?.charAt(0)?.toUpperCase() || "A";

  return (
    <aside className="sidebar">
      <div className="sidebar-icon-rail" aria-label="Quick navigation">
        <div className="rail-brand-mark">
          <AppIcon name="leaf" size={23} />
        </div>

        <div className="rail-icons">
          {navigationItems.map((item) => {
            if (item.superAdminOnly && !isSuperAdmin) {
              return null;
            }

            return (
              <NavLink
                className={({ isActive }) =>
                  isActive ? "rail-icon rail-icon-active" : "rail-icon"
                }
                key={item.path}
                tabIndex={-1}
                to={item.path}
              >
                <AppIcon name={item.icon} size={21} />
              </NavLink>
            );
          })}
        </div>

        <button
          type="button"
          className="rail-icon rail-logout"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
        >
          <AppIcon name="logout" size={21} />
        </button>
      </div>

      <div className="sidebar-panel">
        <div className="sidebar-brand">
          <div className="brand-text">
            <strong>
              Plant<span>Guard</span>
            </strong>
            <small>Admin Console</small>
          </div>
        </div>

        <nav className="sidebar-navigation">
          {navigationItems.map((item) => {
            if (item.superAdminOnly && !isSuperAdmin) {
              return null;
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={getNavigationClass}
              >
                <span className="sidebar-link-icon">
                  <AppIcon name={item.icon} size={19} />
                </span>
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-api-card">
          <span className="api-status-dot" />
          <div>
            <strong>API Connected</strong>
            <small>All systems operational</small>
          </div>
        </div>

        <div className="sidebar-account">
          <div className="sidebar-avatar">{adminInitial}</div>
          <div className="sidebar-user-information">
            <strong>{admin?.name || "Administrator"}</strong>
            <span>{isSuperAdmin ? "Super Administrator" : "Administrator"}</span>
          </div>
          <AppIcon name="chevron" size={16} />
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
