import usersCollection from "@docs/mongodb-model/collections/users.json";
import { getInitials } from "../utils/text";

const BACKEND_ONLY_USER_FIELDS = new Set([
  "passwordHash",
  "emailNormalized",
  "handleNormalized",
  "isActive",
]);

function stripHandlePrefix(handle = "") {
  const rawHandle = String(handle ?? "").trim();
  if (!rawHandle) return "";
  return rawHandle.startsWith("@") ? rawHandle.slice(1) : rawHandle;
}

export function normalizeCanonicalHandle(handle = "") {
  return stripHandlePrefix(handle).toLowerCase();
}

function deriveUserInitials(user = {}) {
  return user.initials || getInitials(user.displayName || user.handle || "");
}

export function stripBackendUserFields(user = {}) {
  return Object.fromEntries(
    Object.entries(user).filter(([field]) => !BACKEND_ONLY_USER_FIELDS.has(field))
  );
}

export const CANONICAL_USERS = usersCollection.map((user) => {
  const stripped = stripBackendUserFields(user);
  return {
    ...stripped,
    handle: stripHandlePrefix(stripped.handle),
    initials: deriveUserInitials(stripped),
  };
});

export const canonicalUsersById = new Map(CANONICAL_USERS.map((user) => [user._id, user]));

export const canonicalUsersByHandle = new Map(
  CANONICAL_USERS.map((user) => [normalizeCanonicalHandle(user.handle), user])
);

/**
 * Resolves display identity fields for a user id. Exported because feeds,
 * comments, and notifications all reference authors/actors by id and need
 * to resolve the same identity shape without duplicating this logic.
 *
 * @param {string} userId - Canonical user id.
 * @returns {Object} Identity fields for the entry.
 */
export function getUserIdentity(userId) {
  const user = canonicalUsersById.get(userId);

  return {
    displayName: user?.displayName ?? "",
    handle: stripHandlePrefix(user?.handle),
    initials: deriveUserInitials(user),
    avatarUrl: user?.avatarUrl ?? null,
  };
}