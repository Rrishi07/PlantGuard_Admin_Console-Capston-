import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useToast } from "../context/ToastContext";
import {
  deactivateUser,
  getApiError,
  getUsers,
  reactivateUser,
} from "../services/api";

function getAvatarColor(name = "") {
  const colors = [
    "blue",
    "green",
    "purple",
    "orange",
    "pink",
  ];

  const characterCode =
    name.charCodeAt(0) || 0;

  return colors[
    characterCode % colors.length
  ];
}

function UsersPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] =
    useState("");
  const [statusFilter, setStatusFilter] =
    useState("all");
  const [
    selectedFarmer,
    setSelectedFarmer,
  ] = useState(null);
  const [updating, setUpdating] =
    useState(false);

  const loadFarmers =
    useCallback(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getUsers();

        const users = Array.isArray(
          response.data
        )
          ? response.data
          : [];

        // The backend returns admin and farmer
        // accounts. Only farmers belong here.
        const farmerAccounts = users.filter(
          (user) =>
            String(
              user.role
            ).toLowerCase() !== "admin"
        );

        setFarmers(farmerAccounts);
      } catch (requestError) {
        setError(
          getApiError(
            requestError,
            "Unable to load farmer accounts."
          )
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    loadFarmers();
  }, [loadFarmers]);

  const activeCount = farmers.filter(
    (farmer) => farmer.is_active
  ).length;

  const inactiveCount = farmers.filter(
    (farmer) => !farmer.is_active
  ).length;

  const filteredFarmers = useMemo(() => {
    const normalizedSearch =
      searchTerm.trim().toLowerCase();

    return farmers.filter((farmer) => {
      const farmerName = String(
        farmer.name || ""
      ).toLowerCase();

      const farmerEmail = String(
        farmer.email || ""
      ).toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        farmerName.includes(
          normalizedSearch
        ) ||
        farmerEmail.includes(
          normalizedSearch
        );

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" &&
          farmer.is_active) ||
        (statusFilter === "inactive" &&
          !farmer.is_active);

      return (
        matchesSearch && matchesStatus
      );
    });
  }, [
    farmers,
    searchTerm,
    statusFilter,
  ]);

  function requestStatusChange(farmer) {
    setSelectedFarmer(farmer);
  }

  function closeConfirmation() {
    if (!updating) {
      setSelectedFarmer(null);
    }
  }

  async function confirmStatusChange() {
    if (!selectedFarmer) {
      return;
    }

    setUpdating(true);

    try {
      if (selectedFarmer.is_active) {
        await deactivateUser(
          selectedFarmer.id
        );
      } else {
        await reactivateUser(
          selectedFarmer.id
        );
      }

      const newActiveStatus =
        !selectedFarmer.is_active;

      setFarmers((currentFarmers) =>
        currentFarmers.map((farmer) =>
          farmer.id === selectedFarmer.id
            ? {
                ...farmer,
                is_active:
                  newActiveStatus,
              }
            : farmer
        )
      );

      showToast(
        newActiveStatus
          ? "Account reactivated successfully."
          : "Account deactivated successfully.",
        "success"
      );

      setSelectedFarmer(null);
    } catch (requestError) {
      showToast(
        getApiError(
          requestError,
          "Failed to update the farmer account."
        ),
        "error"
      );
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <LoadingState message="Loading farmer accounts..." />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadFarmers}
      />
    );
  }

  return (
    <>
      <PageHeader
        title="Farmer Accounts"
        description={`${farmers.length} registered · ${activeCount} active · ${inactiveCount} inactive`}
      />

      <section className="statistics-grid statistics-grid-three">
        <StatCard
          icon="♟"
          label="Total Farmers"
          value={farmers.length}
          description="All registered farmers"
          color="blue"
        />

        <StatCard
          icon="✓"
          label="Active"
          value={activeCount}
          description="Can access PlantGuard"
          color="green"
        />

        <StatCard
          icon="!"
          label="Inactive"
          value={inactiveCount}
          description="Access suspended"
          color="orange"
        />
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
              placeholder="Search farmer name or email..."
            />
          </div>

          <div className="filter-tabs">
            {[
              {
                value: "all",
                label: "All",
              },
              {
                value: "active",
                label: "Active",
              },
              {
                value: "inactive",
                label: "Inactive",
              },
            ].map((option) => (
              <button
                type="button"
                key={option.value}
                className={
                  statusFilter ===
                  option.value
                    ? "filter-tab-active"
                    : ""
                }
                onClick={() =>
                  setStatusFilter(
                    option.value
                  )
                }
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {filteredFarmers.length === 0 ? (
          <EmptyState
            title="No farmer accounts found"
            message="No farmers match the selected search and status filters."
          />
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredFarmers.map(
                  (farmer) => {
                    const initial =
                      farmer.name
                        ?.charAt(0)
                        ?.toUpperCase() ||
                      "F";

                    const avatarColor =
                      getAvatarColor(
                        farmer.name
                      );

                    return (
                      <tr key={farmer.id}>
                        <td>
                          <div className="farmer-cell">
                            <div
                              className={`farmer-avatar avatar-${avatarColor}`}
                            >
                              {initial}
                            </div>

                            <strong>
                              {farmer.name ||
                                "Unknown Farmer"}
                            </strong>
                          </div>
                        </td>

                        <td className="muted-table-text">
                          {farmer.email || "—"}
                        </td>

                        <td className="muted-table-text">
                          {farmer.created_at
                            ? new Date(
                                farmer.created_at
                              ).toLocaleDateString(
                                "en-GB",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                }
                              )
                            : "—"}
                        </td>

                        <td>
                          <span className="neutral-badge">
                            {farmer.language_pref
                              ? farmer.language_pref.toUpperCase()
                              : "—"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={
                              farmer.is_active
                                ? "status-badge status-active"
                                : "status-badge status-inactive"
                            }
                          >
                            {farmer.is_active
                              ? "Active"
                              : "Inactive"}
                          </span>
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="small-edit-button"
                              onClick={() =>
                                navigate(
                                  `/users/${farmer.id}`
                                )
                              }
                            >
                              View Details
                            </button>

                            <button
                              type="button"
                              className={
                                farmer.is_active
                                  ? "small-danger-button"
                                  : "small-success-button"
                              }
                              onClick={() =>
                                requestStatusChange(
                                  farmer
                                )
                              }
                            >
                              {farmer.is_active
                                ? "Deactivate"
                                : "Reactivate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(selectedFarmer)}
        title={
          selectedFarmer?.is_active
            ? "Deactivate farmer?"
            : "Reactivate farmer?"
        }
        message={
          selectedFarmer?.is_active
            ? `Deactivate ${selectedFarmer?.name}? They will not be able to log in to PlantGuard.`
            : `Reactivate ${selectedFarmer?.name}? They will regain access to PlantGuard.`
        }
        confirmText={
          selectedFarmer?.is_active
            ? "Deactivate"
            : "Reactivate"
        }
        type={
          selectedFarmer?.is_active
            ? "danger"
            : "success"
        }
        loading={updating}
        onConfirm={confirmStatusChange}
        onCancel={closeConfirmation}
      />
    </>
  );
}

export default UsersPage;