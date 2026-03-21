import { LIMITS } from "../../constants/constants";

export function normalizeProfileHandle(handle, fallbackId) {
  const base =
    typeof handle === "string" && handle.trim()
      ? handle.trim()
      : typeof fallbackId === "string" && fallbackId.trim()
        ? fallbackId.trim()
        : "";

  if (!base) {
    return null;
  }

  const sanitized = base.startsWith("@") ? base.slice(1) : base;
  const normalized = sanitized.toLowerCase();
  const truncated = normalized.slice(0, Math.max(0, LIMITS.profileHandleMaxLength - 1));
  return `@${truncated}`;
}
