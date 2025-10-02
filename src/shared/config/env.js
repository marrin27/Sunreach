export function getEnv(key, fallback) {
  // CRA expone process.env.REACT_APP_*
  const v = process.env[key];
  return v ?? fallback;
}
