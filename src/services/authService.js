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

export function isValidEmail(email) {
  if (!email || typeof email !== "string") return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export async function loginUser({ email, password, role }) {
  const trimmedEmail = email ? email.trim().toLowerCase() : "";
  const selectedRole = role ? role.toLowerCase() : "";

  if (!trimmedEmail) throw new Error("Email address is required.");
  if (!isValidEmail(trimmedEmail)) throw new Error("Please enter a valid email address (e.g. user@domain.com).");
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
  const trimmedEmail = email ? email.trim().toLowerCase() : "";
  const selectedRole = role ? role.toLowerCase() : "";

  if (!trimmedName) throw new Error("Full name is required.");
  if (trimmedName.length < 2) throw new Error("Full name must contain at least 2 characters.");
  if (!trimmedEmail) throw new Error("Email address is required.");
  if (!isValidEmail(trimmedEmail)) throw new Error("Please provide a valid email address.");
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
    throw new Error("Unable to register account. Database service is currently offline or unreachable. Please verify server connection and try again.");
  }

  throw new Error("Unexpected registration response from authentication service.");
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
