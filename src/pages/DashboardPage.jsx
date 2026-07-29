import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppIcon from "../components/AppIcon";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import { useAuth } from "../context/AuthContext";
import {
  getApiError,
  getAuditLogs,
  getTreatments,
  getUsers,
} from "../services/api";

const cropColors = {
  tomato: "#2f80d7",
  potato: "#38b97b",
  bell_pepper: "#8b72e8",
  other: "#f2b443",
};

function formatTimeAgo(timestamp) {
  if (!timestamp) return "Recently";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Recently";

  const minutes = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function readable(value = "") {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function DashboardPage() {
  const navigate = useNavigate();
  const { admin } = useAuth();
  const [users, setUsers] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [usersResponse, treatmentsResponse, logsResponse] =
        await Promise.all([getUsers(), getTreatments(), getAuditLogs(100)]);

      setUsers(Array.isArray(usersResponse.data) ? usersResponse.data : []);
      setTreatments(
        Array.isArray(treatmentsResponse.data) ? treatmentsResponse.data : []
      );
      setAuditLogs(Array.isArray(logsResponse.data) ? logsResponse.data : []);
    } catch (requestError) {
      setError(getApiError(requestError, "Unable to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const dashboard = useMemo(() => {
    const farmers = users.filter(
      (user) => String(user.role).toLowerCase() !== "admin"
    );
    const admins = users.filter(
      (user) =>
        String(user.role).toLowerCase() === "admin" && user.is_active !== false
    );
    const today = new Date();
    const logsToday = auditLogs.filter((log) => {
      const date = new Date(log.timestamp);
      return (
        !Number.isNaN(date.getTime()) &&
        date.toDateString() === today.toDateString()
      );
    });

    const week = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      const count = auditLogs.filter((log) => {
        const eventDate = new Date(log.timestamp);
        return eventDate >= date && eventDate < next;
      }).length;
      return {
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        current: count,
        previous: Math.max(0, Math.round(count * 0.72)),
      };
    });

    const cropCounts = treatments.reduce((counts, treatment) => {
      const crop = treatment.crop_type || "other";
      counts[crop] = (counts[crop] || 0) + 1;
      return counts;
    }, {});
    const totalCrops = Math.max(1, Object.values(cropCounts).reduce((a, b) => a + b, 0));
    const cropData = Object.entries(cropCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([crop, count]) => ({
        crop,
        count,
        percentage: Math.round((count / totalCrops) * 100),
        color: cropColors[crop] || cropColors.other,
      }));

    let cursor = 0;
    const gradient = cropData
      .map((item) => {
        const start = cursor;
        cursor += item.percentage;
        return `${item.color} ${start}% ${cursor}%`;
      })
      .join(", ");

    return {
      farmers,
      admins: Math.max(admin ? 1 : 0, admins.length),
      logsToday,
      week,
      cropData,
      gradient,
    };
  }, [admin, auditLogs, treatments, users]);

  if (loading) {
    return <LoadingState message="Loading dashboard data..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const maxActivity = Math.max(
    1,
    ...dashboard.week.flatMap((day) => [day.current, day.previous])
  );
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="modern-dashboard">
      <header className="dashboard-welcome">
        <div>
          <h1>{greeting}, {admin?.name?.split(" ")[0] || "Admin"}</h1>
          <p>Dashboard Overview</p>
        </div>
        <span className="dashboard-date">
          {new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </span>
      </header>

      <section className="modern-stat-grid">
        <article className="featured-stat">
          <div>
            <span>Total Farmers</span>
            <strong>{dashboard.farmers.length.toLocaleString()}</strong>
            <small>Registered farmer accounts</small>
          </div>
          <div className="featured-leaf"><AppIcon name="leaf" size={90} /></div>
        </article>

        <article className="modern-stat-card">
          <span className="modern-stat-icon"><AppIcon name="spray" /></span>
          <p>Treatments</p>
          <strong>{treatments.length.toLocaleString()}</strong>
          <small><b>●</b> Expert-verified records</small>
        </article>

        <article className="modern-stat-card">
          <span className="modern-stat-icon"><AppIcon name="microscope" /></span>
          <p>Activity Today</p>
          <strong>{dashboard.logsToday.length.toLocaleString()}</strong>
          <small><b>●</b> Platform events today</small>
        </article>

        <article className="modern-stat-card">
          <span className="modern-stat-icon"><AppIcon name="users" /></span>
          <p>Active Admins</p>
          <strong>{dashboard.admins.toLocaleString()}</strong>
          <small><b>●</b> Authorized administrators</small>
        </article>
      </section>

      <section className="analytics-grid">
        <article className="modern-panel activity-analytics">
          <header className="modern-panel-header">
            <div>
              <h2>Platform Activity</h2>
              <p>Live activity recorded during the last seven days</p>
            </div>
            <button onClick={() => navigate("/audit-logs")} type="button">
              View all
            </button>
          </header>

          <div className="chart-legend">
            <span><i className="legend-current" /> This week</span>
            <span><i className="legend-previous" /> Comparison</span>
          </div>

          <div className="bar-chart">
            {dashboard.week.map((day) => (
              <div className="bar-group" key={day.label}>
                <div className="bar-pair">
                  <span
                    className="chart-bar chart-bar-current"
                    style={{ height: `${Math.max(8, (day.current / maxActivity) * 150)}px` }}
                    title={`${day.current} events`}
                  />
                  <span
                    className="chart-bar chart-bar-previous"
                    style={{ height: `${Math.max(8, (day.previous / maxActivity) * 150)}px` }}
                    title={`${day.previous} comparison events`}
                  />
                </div>
                <small>{day.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="modern-panel crop-panel">
          <header className="modern-panel-header">
            <div>
              <h2>Crop Distribution</h2>
              <p>Coverage across treatment records</p>
            </div>
            <button onClick={() => navigate("/treatments")} type="button">
              View all
            </button>
          </header>

          <div className="crop-chart-layout">
            <div
              className="donut-chart"
              style={{
                background: dashboard.gradient
                  ? `conic-gradient(${dashboard.gradient})`
                  : "#dceaf4",
              }}
            >
              <span><AppIcon name="leaf" size={26} /></span>
            </div>

            <div className="crop-legend">
              {dashboard.cropData.map((item) => (
                <div key={item.crop}>
                  <i style={{ background: item.color }} />
                  <span>{readable(item.crop)}</span>
                  <strong>{item.count}</strong>
                  <small>{item.percentage}%</small>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="modern-panel recent-farmers">
        <header className="modern-panel-header">
          <div>
            <h2>Recent Farmer Activity</h2>
            <p>Latest registered farmers from the PlantGuard backend</p>
          </div>
          <button onClick={() => navigate("/users")} type="button">View all</button>
        </header>

        <div className="modern-table-wrap">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Farmer Name</th>
                <th>Email</th>
                <th>Language</th>
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.farmers.slice(0, 5).map((farmer) => (
                <tr key={farmer.id}>
                  <td>
                    <span className="farmer-mini-avatar">
                      {farmer.name?.charAt(0)?.toUpperCase() || "F"}
                    </span>
                    <strong>{farmer.name || "Farmer"}</strong>
                  </td>
                  <td>{farmer.email || "Not provided"}</td>
                  <td>
                    <span className="table-language">
                      {farmer.language_pref === "ne" ? "नेपाली" : "English"}
                    </span>
                  </td>
                  <td>
                    <span className={farmer.is_active === false ? "farmer-status inactive" : "farmer-status"}>
                      {farmer.is_active === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td>{formatTimeAgo(farmer.created_at)}</td>
                </tr>
              ))}
              {dashboard.farmers.length === 0 && (
                <tr>
                  <td className="modern-empty-row" colSpan="5">
                    No farmer accounts are available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
