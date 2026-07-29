import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  changePassword,
  getApiError,
  updateLanguage,
} from "../services/api";

const initialPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

function SettingsPage() {
  const navigate = useNavigate();
  const { admin, logout } = useAuth();
  const { showToast } = useToast();

  const [language, setLanguage] = useState(
    admin?.language_pref || "en"
  );

  const [passwordForm, setPasswordForm] =
    useState(initialPasswordForm);

  const [savingLanguage, setSavingLanguage] =
    useState(false);

  const [changingPassword, setChangingPassword] =
    useState(false);

  const [passwordError, setPasswordError] =
    useState("");

  const [showPasswords, setShowPasswords] =
    useState(false);

  async function saveLanguage() {
    setSavingLanguage(true);

    try {
      await updateLanguage(language);

      const storedAdmin = JSON.parse(
        localStorage.getItem(
          "plantguard_admin"
        ) || "{}"
      );

      localStorage.setItem(
        "plantguard_admin",
        JSON.stringify({
          ...storedAdmin,
          language_pref: language,
        })
      );

      showToast(
        "Language preference updated successfully.",
        "success"
      );
    } catch (requestError) {
      showToast(
        getApiError(
          requestError,
          "Failed to update language preference."
        ),
        "error"
      );
    } finally {
      setSavingLanguage(false);
    }
  }

  function updatePasswordField(event) {
    const { name, value } = event.target;

    setPasswordForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

    setPasswordError("");
  }

  function validatePasswordForm() {
    if (!passwordForm.currentPassword) {
      return "Please enter your current password.";
    }

    if (passwordForm.currentPassword.length < 8) {
      return "The current password must contain at least 8 characters.";
    }

    if (!passwordForm.newPassword) {
      return "Please enter a new password.";
    }

    if (passwordForm.newPassword.length < 8) {
      return "The new password must contain at least 8 characters.";
    }

    if (
      passwordForm.currentPassword ===
      passwordForm.newPassword
    ) {
      return "The new password must be different from the current password.";
    }

    if (
      passwordForm.newPassword !==
      passwordForm.confirmPassword
    ) {
      return "The new passwords do not match.";
    }

    return "";
  }

  async function handlePasswordChange(event) {
    event.preventDefault();

    const validationError =
      validatePasswordForm();

    if (validationError) {
      setPasswordError(validationError);
      return;
    }

    setChangingPassword(true);
    setPasswordError("");

    try {
      await changePassword({
        current_password:
          passwordForm.currentPassword,
        new_password:
          passwordForm.newPassword,
        confirm_new_password:
          passwordForm.confirmPassword,
      });

      showToast(
        "Password changed successfully. Please sign in again.",
        "success"
      );

      setPasswordForm(initialPasswordForm);

      window.setTimeout(async () => {
        await logout();

        navigate("/login", {
          replace: true,
        });
      }, 1500);
    } catch (requestError) {
      const detail =
        requestError.response?.data?.detail;

      if (
        detail === "invalid_current_password"
      ) {
        setPasswordError(
          "Your current password is incorrect."
        );
      } else if (
        detail ===
        "password_must_be_different"
      ) {
        setPasswordError(
          "The new password must be different from the current password."
        );
      } else {
        setPasswordError(
          getApiError(
            requestError,
            "Failed to change the password."
          )
        );
      }
    } finally {
      setChangingPassword(false);
    }
  }

  const initial =
    admin?.name?.charAt(0)?.toUpperCase() ||
    "A";

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your administrator profile, language and security"
      />

      <section className="settings-layout">
        <article className="panel-card settings-profile-card">
          <div className="settings-avatar">
            {initial}
          </div>

          <h2>
            {admin?.name || "Administrator"}
          </h2>

          <p>
            {admin?.email || "Email unavailable"}
          </p>

          <span className="settings-role-badge">
            {admin?.is_super_admin
              ? "Super Admin"
              : "Administrator"}
          </span>
        </article>

        <div className="settings-main-column">
          <article className="panel-card settings-card">
            <header className="panel-header">
              <div>
                <h2>Profile Information</h2>

                <p>
                  Your PlantGuard administrator
                  account
                </p>
              </div>
            </header>

            <div className="settings-card-content">
              <div className="settings-information-grid">
                <div>
                  <span>Full Name</span>
                  <strong>
                    {admin?.name || "—"}
                  </strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>
                    {admin?.email || "—"}
                  </strong>
                </div>

                <div>
                  <span>Role</span>
                  <strong>
                    {admin?.role || "admin"}
                  </strong>
                </div>

                <div>
                  <span>Account Permission</span>
                  <strong>
                    {admin?.is_super_admin
                      ? "Super Admin"
                      : "Regular Admin"}
                  </strong>
                </div>
              </div>

              <p className="settings-note">
                The current backend does not provide
                an endpoint for changing the
                administrator name or email.
              </p>
            </div>
          </article>

          <article className="panel-card settings-card">
            <header className="panel-header">
              <div>
                <h2>Language Preference</h2>

                <p>
                  Choose your preferred PlantGuard
                  language
                </p>
              </div>
            </header>

            <div className="settings-card-content">
              <div className="language-options">
                <label
                  className={
                    language === "en"
                      ? "language-option language-option-active"
                      : "language-option"
                  }
                >
                  <input
                    type="radio"
                    name="language"
                    value="en"
                    checked={language === "en"}
                    onChange={(event) =>
                      setLanguage(
                        event.target.value
                      )
                    }
                  />

                  <span className="language-icon">
                    EN
                  </span>

                  <span>
                    <strong>English</strong>
                    <small>
                      Display content in English
                    </small>
                  </span>
                </label>

                <label
                  className={
                    language === "ne"
                      ? "language-option language-option-active"
                      : "language-option"
                  }
                >
                  <input
                    type="radio"
                    name="language"
                    value="ne"
                    checked={language === "ne"}
                    onChange={(event) =>
                      setLanguage(
                        event.target.value
                      )
                    }
                  />

                  <span className="language-icon">
                    NE
                  </span>

                  <span>
                    <strong>Nepali</strong>
                    <small>
                      नेपाली भाषा प्रयोग गर्नुहोस्
                    </small>
                  </span>
                </label>
              </div>

              <button
                type="button"
                className="primary-button"
                onClick={saveLanguage}
                disabled={savingLanguage}
              >
                {savingLanguage
                  ? "Saving..."
                  : "Save Language"}
              </button>
            </div>
          </article>

          <article className="panel-card settings-card">
            <header className="panel-header">
              <div>
                <h2>Change Password</h2>

                <p>
                  Update your administrator password
                </p>
              </div>
            </header>

            <form
              className="settings-card-content"
              onSubmit={handlePasswordChange}
            >
              {passwordError && (
                <div className="form-error-message">
                  <span>!</span>
                  <p>{passwordError}</p>
                </div>
              )}

              <div className="form-field">
                <label htmlFor="current-password">
                  Current Password
                </label>

                <input
                  id="current-password"
                  name="currentPassword"
                  type={
                    showPasswords
                      ? "text"
                      : "password"
                  }
                  value={
                    passwordForm.currentPassword
                  }
                  onChange={updatePasswordField}
                  disabled={changingPassword}
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="settings-password-grid">
                <div className="form-field">
                  <label htmlFor="settings-new-password">
                    New Password
                  </label>

                  <input
                    id="settings-new-password"
                    name="newPassword"
                    type={
                      showPasswords
                        ? "text"
                        : "password"
                    }
                    value={
                      passwordForm.newPassword
                    }
                    onChange={updatePasswordField}
                    disabled={changingPassword}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="settings-confirm-password">
                    Confirm New Password
                  </label>

                  <input
                    id="settings-confirm-password"
                    name="confirmPassword"
                    type={
                      showPasswords
                        ? "text"
                        : "password"
                    }
                    value={
                      passwordForm.confirmPassword
                    }
                    onChange={updatePasswordField}
                    disabled={changingPassword}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

              <label className="show-password-option">
                <input
                  type="checkbox"
                  checked={showPasswords}
                  onChange={(event) =>
                    setShowPasswords(
                      event.target.checked
                    )
                  }
                />

                <span>Show passwords</span>
              </label>

              <button
                type="submit"
                className="primary-button"
                disabled={changingPassword}
              >
                {changingPassword
                  ? "Changing Password..."
                  : "Change Password"}
              </button>
            </form>
          </article>
        </div>
      </section>
    </>
  );
}

export default SettingsPage;