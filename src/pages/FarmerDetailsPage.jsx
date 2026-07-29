import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import ConfirmDialog from "../components/ConfirmDialog";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useToast } from "../context/ToastContext";
import {
  deactivateUser,
  getApiError,
  getUsers,
  reactivateUser,
} from "../services/api";

function FarmerDetailsPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [farmer, setFarmer] = useState(null);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] = useState("");
  const [confirmationOpen, setConfirmationOpen] =
    useState(false);
  const [updating, setUpdating] =
    useState(false);

  const loadFarmer = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getUsers();

      const users = Array.isArray(response.data)
        ? response.data
        : [];

      const selectedUser = users.find(
        (user) =>
          String(user.id) === String(userId)
      );

      if (!selectedUser) {
        setError(
          "The requested farmer account was not found."
        );
        return;
      }

      if (
        String(selectedUser.role).toLowerCase() ===
        "admin"
      ) {
        setError(
          "The requested account is not a farmer account."
        );
        return;
      }

      setFarmer(selectedUser);
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "Unable to load the farmer details."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadFarmer();
  }, [loadFarmer]);

  async function changeFarmerStatus() {
    if (!farmer) {
      return;
    }

    setUpdating(true);

    try {
      if (farmer.is_active) {
        await deactivateUser(farmer.id);
      } else {
        await reactivateUser(farmer.id);
      }

      const newStatus = !farmer.is_active;

      setFarmer((currentFarmer) => ({
        ...currentFarmer,
        is_active: newStatus,
      }));

      setConfirmationOpen(false);

      showToast(
        newStatus
          ? "Farmer account reactivated successfully."
          : "Farmer account deactivated successfully.",
        "success"
      );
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
      <LoadingState message="Loading farmer details..." />
    );
  }

  if (error) {
    return (
      <>
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/users")}
        >
          ← Back to Farmers
        </button>

        <ErrorState
          message={error}
          onRetry={loadFarmer}
        />
      </>
    );
  }

  const initial =
    farmer?.name?.charAt(0)?.toUpperCase() ||
    "F";

  return (
    <>
      <button
        type="button"
        className="back-button"
        onClick={() => navigate("/users")}
      >
        ← Back to Farmers
      </button>

      <PageHeader
        title="Farmer Details"
        description="View and manage this farmer account"
        action={
          <button
            type="button"
            className={
              farmer.is_active
                ? "danger-button"
                : "success-button"
            }
            onClick={() =>
              setConfirmationOpen(true)
            }
          >
            {farmer.is_active
              ? "Deactivate Account"
              : "Reactivate Account"}
          </button>
        }
      />

      <section className="farmer-details-layout">
        <article className="panel-card farmer-profile-card">
          <div className="farmer-profile-header">
            <div className="farmer-large-avatar">
              {initial}
            </div>

            <div>
              <h2>
                {farmer.name ||
                  "Unknown Farmer"}
              </h2>

              <p>{farmer.email || "—"}</p>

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
            </div>
          </div>
        </article>

        <article className="panel-card farmer-information-card">
          <header className="panel-header">
            <div>
              <h2>Account Information</h2>

              <p>
                Information returned by the backend
              </p>
            </div>
          </header>

          <div className="details-grid">
            <div className="detail-item">
              <span>Full Name</span>
              <strong>
                {farmer.name || "—"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Email Address</span>
              <strong>
                {farmer.email || "—"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Account ID</span>
              <strong className="detail-id">
                {farmer.id}
              </strong>
            </div>

            <div className="detail-item">
              <span>Role</span>
              <strong>
                {farmer.role || "farmer"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Account Status</span>
              <strong>
                {farmer.is_active
                  ? "Active"
                  : "Inactive"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Super Admin</span>
              <strong>
                {farmer.is_super_admin
                  ? "Yes"
                  : "No"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Preferred Language</span>
              <strong>
                {farmer.language_pref
                  ? farmer.language_pref.toUpperCase()
                  : "Not provided by backend"}
              </strong>
            </div>

            <div className="detail-item">
              <span>Joined Date</span>
              <strong>
                {farmer.created_at
                  ? new Date(
                      farmer.created_at
                    ).toLocaleDateString()
                  : "Not provided by backend"}
              </strong>
            </div>
          </div>
        </article>
      </section>

      <ConfirmDialog
        open={confirmationOpen}
        title={
          farmer.is_active
            ? "Deactivate farmer?"
            : "Reactivate farmer?"
        }
        message={
          farmer.is_active
            ? `Deactivate ${farmer.name}? They will not be able to log in.`
            : `Reactivate ${farmer.name}? They will regain access to PlantGuard.`
        }
        confirmText={
          farmer.is_active
            ? "Deactivate"
            : "Reactivate"
        }
        type={
          farmer.is_active
            ? "danger"
            : "success"
        }
        loading={updating}
        onConfirm={changeFarmerStatus}
        onCancel={() =>
          !updating &&
          setConfirmationOpen(false)
        }
      />
    </>
  );
}

export default FarmerDetailsPage;