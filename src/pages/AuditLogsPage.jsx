import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import {
  getApiError,
  getAuditLogs,
} from "../services/api";

function getEventInformation(eventType = "") {
  const type = eventType.toLowerCase();

  if (type === "login") {
    return {
      label: "Login",
      icon: "✓",
      className: "audit-login",
    };
  }

  if (type === "failed_login") {
    return {
      label: "Failed Login",
      icon: "✕",
      className: "audit-failed",
    };
  }

  if (
    type === "registration" ||
    type === "register"
  ) {
    return {
      label: "Register",
      icon: "♟",
      className: "audit-register",
    };
  }

  if (type.includes("diagnos")) {
    return {
      label: "Diagnose",
      icon: "🌿",
      className: "audit-diagnose",
    };
  }

  if (type.includes("rate_limit")) {
    return {
      label: "Rate Limit",
      icon: "!",
      className: "audit-warning",
    };
  }

  if (type.startsWith("admin")) {
    return {
      label: type
        .replace("admin_", "")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) =>
          letter.toUpperCase()
        ),
      icon: "◆",
      className: "audit-admin",
    };
  }

  return {
    label: type
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      ),
    icon: "•",
    className: "audit-default",
  };
}

function formatDateTime(timestamp) {
  if (!timestamp) {
    return "—";
  }

  const date = new Date(timestamp);

  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }

  return date.toLocaleString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getLogUser(log) {
  if (log.additional_data?.email) {
    return log.additional_data.email;
  }

  if (
    log.additional_data?.new_admin_email
  ) {
    return log.additional_data.new_admin_email;
  }

  if (log.user_id) {
    return log.user_id;
  }

  return "System";
}

function getLogDetail(log) {
  const additionalData =
    log.additional_data || {};

  if (additionalData.detail) {
    return additionalData.detail;
  }

  if (additionalData.target_id) {
    return `Target: ${additionalData.target_id}`;
  }

  if (additionalData.changed_fields) {
    const fields = Object.keys(
      additionalData.changed_fields
    );

    if (fields.length > 0) {
      return `Changed: ${fields.join(", ")}`;
    }
  }

  return log.endpoint || "—";
}

function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] =
    useState("");
  const [eventFilter, setEventFilter] =
    useState("all");

  const loadAuditLogs = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // The current backend supports only `limit`.
      const response = await getAuditLogs(50);

      setLogs(
        Array.isArray(response.data)
          ? response.data
          : []
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "Unable to load audit logs."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  const filteredLogs = useMemo(() => {
    const search =
      searchTerm.trim().toLowerCase();

    return logs.filter((log) => {
      const eventType = String(
        log.event_type || ""
      ).toLowerCase();

      let matchesEvent = true;

      if (eventFilter === "login") {
        matchesEvent =
          eventType === "login";
      } else if (eventFilter === "failed") {
        matchesEvent =
          eventType.includes("failed");
      } else if (
        eventFilter === "diagnose"
      ) {
        matchesEvent =
          eventType.includes("diagnos");
      } else if (eventFilter === "admin") {
        matchesEvent =
          eventType.startsWith("admin");
      }

      const searchableContent = [
        log.event_type,
        log.user_id,
        log.endpoint,
        log.ip_address,
        JSON.stringify(
          log.additional_data || {}
        ),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        searchableContent.includes(search);

      return matchesEvent && matchesSearch;
    });
  }, [
    logs,
    searchTerm,
    eventFilter,
  ]);

  if (loading) {
    return (
      <LoadingState message="Loading security audit logs..." />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadAuditLogs}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Audit Logs"
        description="Immutable security event log · Cannot be deleted"
      />

      <section className="audit-information-box">
        <span>🔒</span>

        <div>
          <strong>
            Security records are immutable
          </strong>

          <p>
            Audit logs cannot be changed or
            deleted from the Admin Console.
          </p>
        </div>
      </section>

      <section className="panel-card table-panel">
        <div className="table-filter-bar">
          <div className="search-box">
            <span>⌕</span>

            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="Search event, user, IP or endpoint..."
            />
          </div>

          <div className="filter-tabs">
            {[
              ["all", "All"],
              ["login", "Login"],
              ["failed", "Failed"],
              ["diagnose", "Diagnose"],
              ["admin", "Admin"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={
                  eventFilter === value
                    ? "filter-tab-active"
                    : ""
                }
                onClick={() =>
                  setEventFilter(value)
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <EmptyState
            title="No audit events found"
            message="No security events match the selected filters."
          />
        ) : (
          <div className="data-table-container">
            <table className="data-table audit-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>User</th>
                  <th>IP Address</th>
                  <th>Detail</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => {
                  const eventInformation =
                    getEventInformation(
                      log.event_type
                    );

                  return (
                    <tr key={log.id}>
                      <td>
                        <span
                          className={`audit-event-badge ${eventInformation.className}`}
                        >
                          <b>
                            {
                              eventInformation.icon
                            }
                          </b>

                          {
                            eventInformation.label
                          }
                        </span>
                      </td>

                      <td className="audit-user-cell">
                        {getLogUser(log)}
                      </td>

                      <td>
                        <code className="ip-address">
                          {log.ip_address ||
                            "Not recorded"}
                        </code>
                      </td>

                      <td className="audit-detail-cell">
                        {getLogDetail(log)}
                      </td>

                      <td className="audit-time-cell">
                        {formatDateTime(
                          log.timestamp
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer className="audit-table-footer">
          <span>
            Showing {filteredLogs.length} of{" "}
            {logs.length} loaded events
          </span>

          <span>
            Latest 50 records
          </span>
        </footer>
      </section>
    </>
  );
}

export default AuditLogsPage;