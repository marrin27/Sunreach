import { getAllUsers } from "./selectors";

const FEATURED_SOURCE_COUNT = 3;

function selectRandomUsers(users, count) {
  const shuffled = [...users];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled.slice(0, count);
}

export const FEATURED_SOURCES_DATASET = selectRandomUsers(
  getAllUsers(),
  FEATURED_SOURCE_COUNT
).map((user) => ({
  id: user.id,
  handle: user.handle,
  displayName: user.displayName,
  initials: user.initials,
  avatarUrl: user.avatarUrl,
  bio: user.bio,
}));
