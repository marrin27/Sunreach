import http from "@/api/httpClient";
import {
  clearClientAuthSession,
  readClientRefreshToken,
} from "@/application/auth/authSession";
import { normalizeProfileShape } from "@/repositories/shared/normalizers";

/**
 * Retrieves the authenticated user from the backend session endpoint.
 *
 * @returns {Promise<Object>} Normalized authenticated public profile.
 */
export async function fetchAuthenticatedUser() {
  const payload = await http.get("/auth/me");
  return normalizeProfileShape(payload);
}

/**
 * Revokes the current refresh token and clears the local auth session.
 *
 * @returns {Promise<Object|null>} Logout response payload, or null without refresh token.
 */
export async function logoutAuthenticatedSession() {
  const refreshToken = readClientRefreshToken();

  try {
    if (!refreshToken) {
      return null;
    }

    return await http.post("/auth/logout", { refreshToken }, { auth: false, retryOnAuth: false });
  } finally {
    clearClientAuthSession();
  }
}
