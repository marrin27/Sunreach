/**
 * Reads an environment variable with a fallback.
 *
 * Next.js only inlines public client variables when they are referenced with
 * static property access. Keep known public keys explicit here; dynamic
 * `process.env[key]` access can resolve to `undefined` in browser bundles.
 *
 * @param {string} key Environment variable name.
 * @param {*} fallback Value returned when the key is unset.
 * @returns {*} Environment value or fallback.
 */
export function getEnv(key, fallback) {
  const publicEnvReaders = {
    NEXT_PUBLIC_API_MODE: () => process.env.NEXT_PUBLIC_API_MODE,
    NEXT_PUBLIC_API_URL: () => process.env.NEXT_PUBLIC_API_URL,
    REACT_APP_API_MODE: () => process.env.REACT_APP_API_MODE,
    REACT_APP_API_URL: () => process.env.REACT_APP_API_URL,
  };

  const v = publicEnvReaders[key]?.() ?? process.env[key];
  return v ?? fallback;
}
