import rawUsers from "@docs/mongodb-model/collections/users.json";

/**
 * Canonical user records keyed by normalized handle (lowercase, with @).
 *
 * Derived from docs/mongodb-model/collections/users.json — the single source
 * of truth for user identity. Do not add users here manually; update the docs
 * collection instead.
 *
 * Backend-only fields (passwordHash, emailNormalized, handleNormalized,
 * isActive) are stripped so they never reach the UI layer.
 *
 * @type {Record<string, Object>}
 */
export const USER_CORE_DATASET = Object.fromEntries(
  rawUsers.map((user) => {
    const handle = user.handle;
    const normalizedKey = `@${(handle.startsWith("@") ? handle.slice(1) : handle).toLowerCase()}`;
    const { passwordHash, emailNormalized, handleNormalized, isActive, ...rest } = user;

    return [normalizedKey, rest];
  })
);
