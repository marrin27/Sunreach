export const normalizeDebates = (debates) =>
  Array.isArray(debates) ? debates.filter(Boolean) : [];
