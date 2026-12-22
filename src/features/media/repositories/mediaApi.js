import http from "@/api/httpClient";

/**
 * Uploads one media file through the backend media endpoint.
 *
 * The backend owns storage, object keys, hashes, and the final public URL.
 *
 * @param {File} file Browser file object.
 * @returns {Promise<Object>} Media metadata returned by the backend.
 */
export async function uploadMediaFile(file) {
  if (!file) {
    throw new Error("No media file provided");
  }

  if (typeof fetch !== "function") {
    throw new Error("Media upload requires fetch support");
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

  return http.delete(`/media/${encodeURIComponent(mediaId)}`);
}
