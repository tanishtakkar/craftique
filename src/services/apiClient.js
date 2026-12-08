import axios from "axios";

const API_BASE_URL = typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL
  ? import.meta.env.VITE_API_URL
  : "http://localhost:5000/api";

let authToken = null;

function restorePersistedToken() {
  if (typeof window === "undefined") return null;
  try {
    const sessionRaw = window.sessionStorage?.getItem("craftique_current_user");
    const localRaw = window.localStorage?.getItem("craftique_current_user");
    const raw = sessionRaw || localRaw;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.token === "string" && parsed.token.trim() !== "") {
        return parsed.token;
      }
    }
  } catch (_) {}
  return null;
}

authToken = restorePersistedToken();

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.request.use((config) => {
  if (!authToken) {
    authToken = restorePersistedToken();
  }
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

export function normalizeApiError(error) {
  if (axios.isCancel(error) || error?.name === "AbortError" || error?.name === "CanceledError") {
    return {
      message: "Request was cancelled.",
      status: null,
      isCancel: true,
      isNetworkError: false,
      isTimeout: false
    };
  }

  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.message?.toLowerCase().includes("timeout")) {
      return {
        message: "Request timed out after 10 seconds. The remote server took too long to respond.",
        status: 408,
        isCancel: false,
        isNetworkError: true,
        isTimeout: true
      };
    }

    if (!error.response) {
      return {
        message: "Network error: Unable to reach the remote API service. Please verify your connection.",
        status: null,
        isCancel: false,
        isNetworkError: true,
        isTimeout: false
      };
    }

    const statusCode = error.response.status;
    const statusText = error.response.statusText || "Error";
    let friendlyMessage = `HTTP Error ${statusCode}: ${statusText}`;

    if (statusCode === 404) {
      friendlyMessage = "The requested resource could not be found on the remote server (404).";
    } else if (statusCode === 500) {
      friendlyMessage = "The remote server encountered an internal error (500).";
    } else if (statusCode === 503) {
      friendlyMessage = "The service is temporarily unavailable or undergoing maintenance (503).";
    }

    return {
      message: friendlyMessage,
      status: statusCode,
      isCancel: false,
      isNetworkError: false,
      isTimeout: false
    };
  }

  return {
    message: error?.message || "An unexpected error occurred during the API operation.",
    status: null,
    isCancel: false,
    isNetworkError: false,
    isTimeout: false
  };
}

export default apiClient;
