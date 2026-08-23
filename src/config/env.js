/**
 * Reads a public environment variable with a fallback.
 *
 * Only a small allowlist of non-sensitive client variables is exposed to the
 * browser bundle. Secrets such as API keys or service credentials must live on
 * the server side and never be read here.
 *
 * @param {string} key Environment variable name.
 * @param {*} fallback Value returned when the key is unset.
 * @returns {*} Environment value or fallback.
 */
const PUBLIC_ENV_KEYS = new Set([
  "VITE_API_MODE",
  "VITE_API_URL",
  "VITE_DEFAULT_LANGUAGE",
  "VITE_MOCK_DOMAINS",
]);

export function getEnv(key, fallback) {
  if (!PUBLIC_ENV_KEYS.has(key)) {
    return fallback;
  }

  const viteEnv = typeof __VITE_ENV__ !== "undefined" ? __VITE_ENV__ : {};
  const processEnv = globalThis.process?.env ?? {};
  const publicEnvReaders = {
    VITE_API_MODE: () => viteEnv.VITE_API_MODE ?? processEnv.VITE_API_MODE,
    VITE_API_URL: () => viteEnv.VITE_API_URL ?? processEnv.VITE_API_URL,
    VITE_DEFAULT_LANGUAGE: () => viteEnv.VITE_DEFAULT_LANGUAGE ?? processEnv.VITE_DEFAULT_LANGUAGE,
    VITE_MOCK_DOMAINS: () => viteEnv.VITE_MOCK_DOMAINS ?? processEnv.VITE_MOCK_DOMAINS,
  };

  const value = publicEnvReaders[key]?.() ?? viteEnv[key] ?? processEnv[key];
  return value ?? fallback;
}
