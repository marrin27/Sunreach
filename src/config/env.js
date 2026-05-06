/**
 * Reads an environment variable with a fallback.
 *
 * CRA only exposes variables prefixed with `REACT_APP_` to client code, so
 * callers should pass already-approved public keys.
 *
 * @param {string} key Environment variable name.
 * @param {*} fallback Value returned when the key is unset.
 * @returns {*} Environment value or fallback.
 */
export function getEnv(key, fallback) {
  const v = process.env[key];
  return v ?? fallback;
}
