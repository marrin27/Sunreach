const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  month: "short",
  day: "numeric",
  year: "numeric",
});

function ensureDateInstance(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatAbsoluteTime(value) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  return DATE_TIME_FORMATTER.format(date);
}

export function formatRelativeTime(value, { now = Date.now() } = {}) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const diffInSeconds = Math.max(0, Math.round((now - date.getTime()) / 1000));

  if (diffInSeconds < 60) {
    return `${Math.max(diffInSeconds, 1)} s`;
  }

  const diffInMinutes = Math.round(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} m`;
  }

  const diffInHours = Math.round(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} h`;
  }

  const diffInDays = Math.round(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays} d`;
  }

  const monthFormatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
  });

  if (diffInDays < 365) {
    return monthFormatter.format(date);
  }

  const yearFormatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return yearFormatter.format(date);
}

export function formatNewsRelativeTimeLabel(value, fallback = "") {
  const relative = formatRelativeTime(value);
  if (relative) {
    return relative;
  }

  return fallback;
}

export function formatCreatedMonthYear(value) {
  const date = ensureDateInstance(value);
  if (!date) {
    return "";
  }

  const formatter = new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  });

  return `Se creó en ${formatter.format(date)}`;
}
