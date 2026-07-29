import { useState } from "react";
import { Navigate } from "react-router-dom";

import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  createAdmin,
  getApiError,
} from "../services/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function AddAdminPage() {
  const { isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] =
    useState(false);
  const [submitting, setSubmitting] =
    useState(false);
  const [error, setError] = useState("");
  const [successEmail, setSuccessEmail] =
    useState("");

  if (!isSuperAdmin) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  function updateField(event) {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

    setError("");
    setSuccessEmail("");
  }

  function validateForm() {
    const cleanName = form.name.trim();
    const cleanEmail = form.email
      .trim()
      .toLowerCase();

    if (!cleanName) {
      return "Please enter the administrator's full name.";
    }

    if (!cleanEmail) {
      return "Please enter an email address.";
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return "Please enter a valid email address.";
    }

    if (!form.password) {
      return "Please enter a password.";
    }

    if (form.password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (
      form.password !== form.confirmPassword
    ) {
      return "Passwords do not match.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const cleanName = form.name.trim();
    const cleanEmail = form.email
      .trim()
      .toLowerCase();

    setSubmitting(true);
    setError("");
    setSuccessEmail("");

    try {
      await createAdmin({
        name: cleanName,
        email: cleanEmail,
        password: form.password,
      });

      setSuccessEmail(cleanEmail);
      setForm(initialForm);

      showToast(
        `Admin account created for ${cleanEmail}.`,
        "success"
      );
    } catch (requestError) {
      let message = getApiError(
        requestError,
        "Failed to create the administrator account."
      );

      if (
        requestError.response?.status === 409
      ) {
        message =
          "This email is already registered.";
      }

      if (
        requestError.response?.status === 403
      ) {
        message =
          "Only Super Admins can create administrator accounts.";
      }

      setError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Add New Admin"
        description="Only Super Admins can create new administrator accounts"
      />

      <section className="add-admin-layout">
        <div className="add-admin-main-column">
          <div className="warning-information-box">
            <span className="information-box-icon">
              !
            </span>

            <div>
              <strong>
                Regular Admin privileges
              </strong>

              <p>
                New admin accounts can manage
                treatments, farmers and audit logs,
                but they cannot create other admin
                accounts.
              </p>
            </div>
          </div>

          <form
            className="panel-card add-admin-form"
            onSubmit={handleSubmit}
          >
            {error && (
              <div
                className="form-error-message"
                role="alert"
              >
                <span>!</span>
                <p>{error}</p>
              </div>
            )}

            {successEmail && (
              <div
                className="form-success-message"
                role="status"
              >
                <span>✓</span>

                <p>
                  Admin account successfully created
                  for <strong>{successEmail}</strong>.
                </p>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="admin-name">
                Full Name
              </label>

              <input
                id="admin-name"
                name="name"
                type="text"
                value={form.name}
                onChange={updateField}
                placeholder="Enter full name"
                disabled={submitting}
                maxLength={100}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="new-admin-email">
                Email Address
              </label>

              <input
                id="new-admin-email"
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                placeholder="admin@plantguard.com"
                disabled={submitting}
                autoComplete="email"
                required
              />
            </div>

            <div className="admin-password-grid">
              <div className="form-field">
                <label htmlFor="new-admin-password">
                  Password
                </label>

                <input
                  id="new-admin-password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={form.password}
                  onChange={updateField}
                  placeholder="Minimum 8 characters"
                  disabled={submitting}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="confirm-admin-password">
                  Confirm Password
                </label>

                <input
                  id="confirm-admin-password"
                  name="confirmPassword"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={form.confirmPassword}
                  onChange={updateField}
                  placeholder="Repeat password"
                  disabled={submitting}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <label className="show-password-option">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) =>
                  setShowPassword(
                    event.target.checked
                  )
                }
                disabled={submitting}
              />

              <span>Show passwords</span>
            </label>

            <button
              type="submit"
              className="primary-button create-admin-button"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="button-spinner" />
                  Creating account...
                </>
              ) : (
                "Create Admin Account →"
              )}
            </button>
          </form>
        </div>

        <aside className="secure-sharing-box">
          <span className="secure-sharing-icon">
            🔐
          </span>

          <div>
            <strong>
              Share credentials securely
            </strong>

            <p>
              After creating the account, share the
              email and password with the new
              administrator in person or through a
              secure private message.
            </p>

            <p>
              The new administrator signs in from
              the same PlantGuard Admin Console
              login page.
            </p>
          </div>
        </aside>
      </section>
    </>
  );
}

export default AddAdminPage;