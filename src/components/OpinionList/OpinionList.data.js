export const normalizeOpinions = (opinions) =>
  Array.isArray(opinions) ? opinions.filter(Boolean) : [];
