import http from "@/api/httpClient";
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
