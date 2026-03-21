export const POST_REPUTATION_STATES = ["veraz", "no-verificada", "dudosa", "falsa"];

export function createRelativePostDates(referenceTime) {
  return {
    minutesAgo: (value) => new Date(referenceTime - value * 60 * 1000).toISOString(),
    hoursAgo: (value) => new Date(referenceTime - value * 60 * 60 * 1000).toISOString(),
    daysAgo: (value) => new Date(referenceTime - value * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export function buildPostReputation(post, index = 0, hoursAgo) {
  if (!post) {
    return { status: "no-verificada", updatedAt: null };
  }

  const rawStatus =
    post.reputation?.status ??
    post.reputationStatus ??
    post.trustStatus ??
    POST_REPUTATION_STATES[index % POST_REPUTATION_STATES.length];
  const status = POST_REPUTATION_STATES.includes(rawStatus) ? rawStatus : "no-verificada";
  const updatedAt =
    status === "no-verificada"
      ? null
      : post.reputation?.updatedAt ?? post.reputationUpdatedAt ?? hoursAgo(6 + index * 3);

  return {
    status,
    updatedAt,
  };
}
