import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();

  const {
    login,
    isAuthenticated,
    initializing,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] =
    useState(false);
  const [submitting, setSubmitting] =
    useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!initializing && isAuthenticated) {
      navigate("/dashboard", {
        replace: true,
      });
    }
  }, [
    initializing,
    isAuthenticated,
    navigate,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await login(cleanEmail, password);

      navigate("/dashboard", {
        replace: true,
      });
    } catch (loginError) {
      setError(
        loginError.message ||
          "Unable to sign in to the Admin Console."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (initializing) {
    return (
      <div className="full-page-loading">
        <div className="loading-spinner" />
        <p>Checking your session...</p>
      </div>
    );
  }

  return (
    <main className="login-page">
      <div className="login-background-glow" />

      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            🌿
          </div>

          <div>
            <strong>PlantGuard</strong>
            <span>Admin Console</span>
          </div>
        </div>

        <div className="login-heading">
          <h1>Welcome back</h1>

          <p>
            Sign in to manage PlantGuard safely and
            efficiently.
          </p>
        </div>

        {error && (
          <div
            className="form-error-message"
            role="alert"
          >
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <label htmlFor="admin-email">
            Email address
          </label>

          <div className="input-container">
            <span className="input-icon">
              @
            </span>

            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="admin@plantguard.com"
              autoComplete="email"
              disabled={submitting}
              required
            />
          </div>

          <label htmlFor="admin-password">
            Password
          </label>

          <div className="input-container">
            <span className="input-icon">
              ●
            </span>

            <input
              id="admin-password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={submitting}
              required
            />

            <button
              type="button"
              className="password-visibility-button"
              onClick={() =>
                setShowPassword(
                  (currentValue) =>
                    !currentValue
                )
              }
              disabled={submitting}
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="primary-button login-submit-button"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="button-spinner" />
                Signing in...
              </>
            ) : (
              "Sign in to Admin Console →"
            )}
          </button>
        </form>

        <div className="login-security-note">
          <span>🔒</span>

          <p>
            Authorised PlantGuard administrators
            only
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;