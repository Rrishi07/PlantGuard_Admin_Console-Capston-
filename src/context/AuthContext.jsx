import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  getApiError,
  getCurrentUser,
  loginAdmin,
  logoutAdmin,
} from "../services/api";

const AuthContext = createContext(null);

function readStoredAdmin() {
  const storedAdmin = localStorage.getItem(
    "plantguard_admin"
  );

  if (!storedAdmin) {
    return null;
  }

  try {
    return JSON.parse(storedAdmin);
  } catch {
    localStorage.removeItem("plantguard_admin");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(readStoredAdmin);
  const [initializing, setInitializing] = useState(true);

  const accessToken = localStorage.getItem(
    "plantguard_access_token"
  );

  const isAuthenticated = Boolean(accessToken && admin);
  const isSuperAdmin = Boolean(admin?.is_super_admin);

  useEffect(() => {
    async function validateStoredSession() {
      const token = localStorage.getItem(
        "plantguard_access_token"
      );

      if (!token) {
        setInitializing(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        const storedAdmin = readStoredAdmin();

        const currentAdmin = {
          ...response.data,
          is_super_admin: Boolean(
            response.data?.is_super_admin ??
              storedAdmin?.is_super_admin
          ),
        };

        if (
          String(currentAdmin.role).toLowerCase() !==
          "admin"
        ) {
          clearAuthentication();
          return;
        }

        setAdmin(currentAdmin);

        localStorage.setItem(
          "plantguard_admin",
          JSON.stringify(currentAdmin)
        );
      } catch {
        clearAuthentication();
      } finally {
        setInitializing(false);
      }
    }

    validateStoredSession();
  }, []);

  function clearAuthentication() {
    localStorage.removeItem(
      "plantguard_access_token"
    );
    localStorage.removeItem(
      "plantguard_refresh_token"
    );
    localStorage.removeItem("plantguard_admin");

    setAdmin(null);
  }

  async function login(email, password) {
    try {
      const loginResponse = await loginAdmin(
        email.trim().toLowerCase(),
        password
      );

      const loginData = loginResponse.data;

      if (
        String(loginData.role).toLowerCase() !== "admin"
      ) {
        throw new Error(
          "This portal is for administrators only."
        );
      }

      if (!loginData.access_token) {
        throw new Error(
          "The backend did not return an access token."
        );
      }

      localStorage.setItem(
        "plantguard_access_token",
        loginData.access_token
      );

      if (loginData.refresh_token) {
        localStorage.setItem(
          "plantguard_refresh_token",
          loginData.refresh_token
        );
      }

      // The login endpoint does not return the admin's
      // name and email, so fetch them from /user/me.
      const profileResponse = await getCurrentUser();
      const profile = profileResponse.data;

      const currentAdmin = {
        id: profile.id,
        name: profile.name || "Administrator",
        email: profile.email || email,
        role: profile.role || loginData.role,
        language_pref: profile.language_pref,
        is_active: profile.is_active,
        is_super_admin: Boolean(
          loginData.is_super_admin ??
            profile.is_super_admin
        ),
      };

      localStorage.setItem(
        "plantguard_admin",
        JSON.stringify(currentAdmin)
      );

      setAdmin(currentAdmin);

      return currentAdmin;
    } catch (error) {
      clearAuthentication();

      const backendDetail =
        error.response?.data?.detail;

      if (backendDetail === "invalid_credentials") {
        throw new Error(
          "Incorrect email address or password."
        );
      }

      if (backendDetail === "account_deactivated") {
        throw new Error(
          "Your account has been deactivated."
        );
      }

      if (error instanceof Error && !error.response) {
        throw error;
      }

      throw new Error(
        getApiError(error, "Unable to sign in.")
      );
    }
  }

  async function logout() {
    try {
      await logoutAdmin();
    } catch {
      // Clear local authentication even if the API fails.
    } finally {
      clearAuthentication();
    }
  }

  const value = {
    admin,
    initializing,
    isAuthenticated,
    isSuperAdmin,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}