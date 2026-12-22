import http from "@/api/httpClient";
import { isArrayPayload, isObjectPayload } from "@/api/apiRepository";

/**
 * Retrieves the featured sources from the backend.
 *
 * @returns {Promise<Array<Object>>} Featured sources.
 */
export async function listFeaturedSources() {
  const data = await http.get("/featured-sources");

  const isValid =
    isArrayPayload(data) &&
    data.every(
      (source) =>
        isObjectPayload(source) &&
        (typeof source.id === "string" || typeof source.id === "number") &&
        typeof source.handle === "string" &&
        typeof source.displayName === "string" &&
        typeof source.initials === "string" &&
        (source.avatarUrl === null || typeof source.avatarUrl === "string") &&
        typeof source.bio === "string"
    );

  if (!isValid) {
    throw new Error("Invalid API response");
  }

  return data;
}
