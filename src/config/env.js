/**
 * Reads an environment variable with a fallback.
 *
 * Vite injects public client variables through `__VITE_ENV__`. Legacy
 * `NEXT_PUBLIC_*` and `REACT_APP_*` keys are kept as fallbacks during migration.
 *
 * @param {string} key Environment variable name.
 * @param {*} fallback Value returned when the key is unset.
 * @returns {*} Environment value or fallback.
 */
export function getEnv(key, fallback) {
  const viteEnv = typeof __VITE_ENV__ !== "undefined" ? __VITE_ENV__ : {};
  const processEnv = globalThis.process?.env ?? {};
  const publicEnvReaders = {
    VITE_API_MODE: () => viteEnv.VITE_API_MODE,
    VITE_API_URL: () => viteEnv.VITE_API_URL,
    NEXT_PUBLIC_API_MODE: () => viteEnv.VITE_API_MODE ?? processEnv.NEXT_PUBLIC_API_MODE,
    NEXT_PUBLIC_API_URL: () => viteEnv.VITE_API_URL ?? processEnv.NEXT_PUBLIC_API_URL,
    REACT_APP_API_MODE: () => viteEnv.VITE_API_MODE ?? processEnv.REACT_APP_API_MODE,
    REACT_APP_API_URL: () => viteEnv.VITE_API_URL ?? processEnv.REACT_APP_API_URL,
  };

  const v = publicEnvReaders[key]?.() ?? viteEnv[key] ?? processEnv[key];
  return v ?? fallback;
}
