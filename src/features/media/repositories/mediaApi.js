import http, { isMockApiMode } from "@/api/httpClient";

/**
 * Builds a browser-local media metadata object for mock mode.
 *
 * @param {File} file Media file selected by the user.
 * @returns {Object} Media metadata compatible with the backend response.
 */
function buildMockMediaMetadata(file) {
  const id = `mock-media-${Date.now()}-${file.name}`;
  const url = URL.createObjectURL(file);

  return {
    id,
    original_filename: file.name,
    content_type: file.type,
    size_bytes: file.size,
    sha256: "",
    url,
    status: "ready",
    created_at: new Date().toISOString(),
  };
}

/**
 * Uploads one media file through the backend media endpoint.
 *
 * The backend owns storage, object keys, hashes, and the final public URL. In
 * mock mode this returns a local object URL so existing UI previews continue to
 * work without a running API.
 *
 * @param {File} file Browser file object.
 * @returns {Promise<Object>} Media metadata returned by the backend.
 */
export async function uploadMediaFile(file) {
  if (!file) {
    throw new Error("No media file provided");
  }

  if (isMockApiMode() || typeof fetch !== "function") {
    return buildMockMediaMetadata(file);
  }

  const formData = new FormData();
  formData.append("file", file);

  return http.post("/media", formData);
}

/**
 * Fetches media metadata from the backend.
 *
 * @param {string} mediaId Backend media id.
 * @returns {Promise<Object|null>} Media metadata.
 */
export function getMedia(mediaId) {
  if (!mediaId) {
    return Promise.resolve(null);
  }

  if (isMockApiMode()) {
    return Promise.resolve(null);
  }

  return http.get(`/media/${encodeURIComponent(mediaId)}`);
}

/**
 * Deletes one media object from backend storage.
 *
 * @param {string} mediaId Backend media id.
 * @returns {Promise<null>}
 */
export function deleteMedia(mediaId) {
  if (!mediaId) {
    return Promise.resolve(null);
  }

  if (isMockApiMode()) {
    return Promise.resolve(null);
  }

  return http.delete(`/media/${encodeURIComponent(mediaId)}`);
}
