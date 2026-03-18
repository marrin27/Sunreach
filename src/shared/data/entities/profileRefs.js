export const profileRef = (handle, extra = {}) => ({
  handle,
  ...extra,
});

export const authoredEntry = (handle, entry = {}) => ({
  ...entry,
  handle,
});
