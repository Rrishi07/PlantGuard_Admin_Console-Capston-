import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Attach the access token to every authenticated request.
api.interceptors.request.use(
  (config) => {
    const accessToken = localStorage.getItem(
      "plantguard_access_token"
    );

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Clear authentication when the access token is invalid or expired.
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.includes("/auth/login") &&
      !error.config?.url?.includes("user/change-password")
    ) {
      localStorage.removeItem("plantguard_access_token");
      localStorage.removeItem("plantguard_refresh_token");
      localStorage.removeItem("plantguard_admin");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export function getApiError(error, fallbackMessage) {
  if (!error.response) {
    return "Cannot connect to the PlantGuard backend.";
  }

  const detail = error.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || String(item))
      .join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return fallbackMessage || "The request failed.";
}
// Settings
export const updateLanguage = (languagePreference) =>
  api.put("/user/language", {
    language_pref: languagePreference,
  });

export const changePassword = (passwordData) =>
  api.put("/user/change-password", passwordData);

// Authentication
export const loginAdmin = (email, password) =>
  api.post("/auth/login", {
    email,
    password,
  });

export const getCurrentUser = () =>
  api.get("/user/me");

export const logoutAdmin = () =>
  api.post("/auth/logout");

export const refreshAccessToken = (refreshToken) =>
  api.post("/auth/refresh", {
    refresh_token: refreshToken,
  });

// Farmers
export const getUsers = () =>
  api.get("/admin/users");

export const deactivateUser = (userId) =>
  api.patch(`/admin/users/${userId}/deactivate`);

export const reactivateUser = (userId) =>
  api.patch(`/admin/users/${userId}/reactivate`);

// Treatments management
export const getTreatments = () =>
  api.get("/admin/treatments");

export const createTreatment = (treatmentData) =>
  api.post("/admin/treatments", treatmentData);

export const updateTreatment = (
  treatmentId,
  treatmentData
) =>
  api.put(
    `/admin/treatments/${treatmentId}`,
    treatmentData
  );

export const deactivateTreatment = (treatmentId) =>
  api.delete(`/admin/treatments/${treatmentId}`);

export const reactivateTreatment = (treatmentId) =>
  api.put(`/admin/treatments/${treatmentId}`, {
    is_active: true,
  });

// Audit logs
export const getAuditLogs = (limit = 50) =>
  api.get("/admin/audit-logs", {
    params: {
      limit,
    },
  });

// Administrators
export const createAdmin = (adminData) =>
  api.post("/admin/create-admin", adminData);

export default api;