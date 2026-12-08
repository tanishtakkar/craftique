import { apiClient, setAuthToken, normalizeApiError } from "./apiClient.js";

export const VALID_ROLES = ["homeowner", "builder", "professional"];

export const DEMO_USERS = [
  {
    id: "user_demo_homeowner",
    name: "Amanjot Singh",
    email: "amanjot@craftique.local",
    role: "homeowner",
    location: "Chandigarh"
  },
  {
    id: "user_demo_builder",
    name: "Vikram Malhotra",
    email: "vikram@apexstructural.local",
    role: "builder",
    location: "Mohali"
  },
  {
    id: "user_demo_pro",
    name: "Ar. Maya Sharma",
    email: "maya@architects.local",
    role: "professional",
    location: "Panchkula"
  }
];

const DEMO_PASSWORD = "Password@123";

export function normalizeClientEmail(email) {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

export function isValidEmail(email) {
  const normalized = normalizeClientEmail(email);
  if (!normalized || normalized.length > 254 || /\s/.test(normalized)) return false;
  const parts = normalized.split("@");
  if (parts.length !== 2) return false;
  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart || localPart.length > 64) return false;
  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) return false;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)) return false;
  if (domainPart.startsWith(".") || domainPart.endsWith(".") || domainPart.includes("..")) return false;
  const labels = domainPart.split(".");
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!label || label.length > 63) return false;
    if (label.startsWith("-") || label.endsWith("-") || !/^[a-z0-9-]+$/.test(label)) return false;
  }
  const tld = labels[labels.length - 1];
  return /^[a-z]{2,63}$/.test(tld);
}

export async function loginUser({ email, password, role }) {
  const trimmedEmail = normalizeClientEmail(email);
  const selectedRole = role ? role.toLowerCase() : "";

  if (!trimmedEmail || !isValidEmail(trimmedEmail)) throw new Error("Please enter a valid email address.");
  if (!password) throw new Error("Password is required.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters in length.");
  if (!selectedRole || !VALID_ROLES.includes(selectedRole)) {
    throw new Error("Please select a valid platform role (Homeowner, Builder, or Professional).");
  }

  try {
    const response = await apiClient.post("/auth/login", {
      email: trimmedEmail,
      password,
      role: selectedRole
    });

    if (response.data?.user) {
      const user = response.data.user;
      if (user.token) {
        setAuthToken(user.token);
      }
      return user;
    }
  } catch (err) {
    const normalized = normalizeApiError(err);
    
    if (normalized.status && [400, 401, 403, 409].includes(normalized.status)) {
      throw new Error(err.response?.data?.error || normalized.message);
    }

    console.warn(`[AUTH SERVICE] Remote authentication service unavailable (${normalized.message}). Evaluating fallback policy.`);
  }

  const isProduction =
    (typeof import.meta !== "undefined" && import.meta.env?.PROD) ||
    (typeof process !== "undefined" && process.env?.NODE_ENV === "production");
  if (isProduction) {
    throw new Error("Authentication service is currently offline. Sign in requires an active database connection.");
  }

  const knownDemo = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === trimmedEmail && u.role.toLowerCase() === selectedRole
  );

  if (!knownDemo) {
    throw new Error("Authentication service is currently offline. Sign in for non-demo accounts requires an active backend database connection.");
  }

  if (password !== DEMO_PASSWORD) {
    throw new Error("Invalid email or password credentials.");
  }

  setAuthToken(null);

  return {
    id: knownDemo.id,
    name: knownDemo.name,
    email: knownDemo.email,
    role: knownDemo.role,
    location: knownDemo.location,
    isDemoFallback: true,
    token: null,
    authenticatedAt: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  };
}

export async function registerUser({ name, email, password, confirmPassword, role, termsAccepted }) {
  const trimmedName = name ? name.trim() : "";
  const trimmedEmail = normalizeClientEmail(email);
  const selectedRole = role ? role.toLowerCase() : "";

  if (!trimmedName) throw new Error("Full name is required.");
  if (trimmedName.length < 2) throw new Error("Full name must contain at least 2 characters.");
  if (!trimmedEmail || !isValidEmail(trimmedEmail)) throw new Error("Please enter a valid email address.");
  if (!password) throw new Error("Password is required.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters in length.");
  if (password !== confirmPassword) throw new Error("Passwords do not match. Please re-enter your password confirmation.");
  if (!selectedRole || !VALID_ROLES.includes(selectedRole)) {
    throw new Error("Please designate your role as Homeowner, Builder, or Professional.");
  }
  if (!termsAccepted) throw new Error("You must agree to the CRAFTIQUE Platform Terms & Guidelines.");

  try {
    const response = await apiClient.post("/auth/register", {
      name: trimmedName,
      email: trimmedEmail,
      password,
      confirmPassword,
      role: selectedRole
    });

    if (response.data?.user) {
      const user = {
        ...response.data.user,
        requiresVerification: Boolean(response.data.requiresVerification),
        message: response.data.message || "",
        emailDelivery: response.data.emailDelivery || null
      };
      if (user.token && !user.requiresVerification) {
        setAuthToken(user.token);
      }
      return user;
    }
  } catch (err) {
    const normalized = normalizeApiError(err);
    const status = normalized.status || err?.response?.status || null;
    const serverError = err?.response?.data?.error;

    if (status === 409) {
      throw new Error(serverError || "This email address is already registered. Please log in.");
    }
    if (status === 400) {
      throw new Error(serverError || "Please enter a valid email address.");
    }
    if (status === 401 || status === 403) {
      throw new Error(serverError || normalized.message);
    }
    if (status === 429) {
      throw new Error(serverError || "Too many registration attempts. Please try again later.");
    }
    if (status === 503) {
      throw new Error(serverError || "Service is temporarily unavailable because the database is offline. Please try again shortly.");
    }
    if (status && status >= 500) {
      throw new Error("An unexpected server error occurred while creating your account. Please try again later.");
    }
    throw new Error("Unable to reach the authentication server. Please verify your connection and try again.");
  }

  throw new Error("Unexpected registration response from authentication service.");
}

export async function verifyEmailToken(token) {
  try {
    const response = await apiClient.get("/auth/verify-email", {
      params: { token }
    });
    return {
      success: true,
      message: response.data?.message || "Your email has been verified successfully.",
      user: response.data?.user || null
    };
  } catch (err) {
    const status = err?.response?.status || null;
    const serverError = err?.response?.data?.error;
    if (status === 410) {
      throw new Error(serverError || "This verification link has expired. Request a new one.");
    }
    if (status === 400) {
      throw new Error(serverError || "This verification link is invalid or has already been used.");
    }
    throw new Error(serverError || "Unable to verify your email address right now. Please try again.");
  }
}

export async function resendVerificationEmail(email) {
  const normalized = normalizeClientEmail(email);
  if (!normalized || !isValidEmail(normalized)) {
    throw new Error("Please enter a valid email address.");
  }
  try {
    const response = await apiClient.post("/auth/resend-verification", { email: normalized });
    return {
      success: true,
      message: response.data?.message || "Please check your email to verify your account."
    };
  } catch (err) {
    const status = err?.response?.status || null;
    const serverError = err?.response?.data?.error;
    if (status === 429) {
      throw new Error(serverError || "Too many verification email requests. Please wait before requesting another link.");
    }
    if (status === 503) {
      throw new Error(serverError || "Email delivery service is not configured.");
    }
    throw new Error(serverError || "Unable to resend verification email right now.");
  }
}

export async function fetchUserProfile() {
  try {
    const response = await apiClient.get("/auth/me");
    if (response.data?.user) {
      return response.data.user;
    }
    throw new Error("Unable to load account profile.");
  } catch (err) {
    const normalized = normalizeApiError(err);
    throw new Error(err.response?.data?.error || normalized.message || "Unable to load account profile.");
  }
}

export async function updateUserProfile({ name, location, companyName }) {
  try {
    const response = await apiClient.put("/auth/me", {
      name,
      location,
      companyName
    });
    if (response.data?.user) {
      const user = response.data.user;
      if (user.token) {
        setAuthToken(user.token);
      }
      return user;
    }
    throw new Error("Unable to update account profile.");
  } catch (err) {
    const normalized = normalizeApiError(err);
    throw new Error(err.response?.data?.error || normalized.message || "Unable to update account profile.");
  }
}
