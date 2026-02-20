export const buildInitials = (displayName, handle) => {
  const base = displayName || handle || "";
  if (!base) {
    return "";
  }

  return base
    .replace(/^@/, "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};
