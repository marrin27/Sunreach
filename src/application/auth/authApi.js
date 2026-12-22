import http from "@/api/httpClient";
import {
  clearClientAuthSession
} from "@/application/auth/authSession";
import { normalizeUserShape } from "@/contracts/normalizers";

/**
 * Retrieves the authenticated user from the backend session endpoint.
 *
 * @returns {Promise<Object>} Normalized authenticated public profile.
 */
export async function fetchAuthenticatedUser() {
  const payload = await http.get("/auth/me");
  return normalizeUserShape(payload);
}

/**
 * Logs out through the backend and always clears local auth state.
 *
 * @returns {Promise<Object|Array|null>} Logout response payload.
 */
export async function logoutAuthenticatedSession() {
  try {
    return await http.post("/auth/logout", null, { auth: false, retryOnAuth: false });
  } finally {
    clearClientAuthSession();
  }
}
