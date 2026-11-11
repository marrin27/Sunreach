// generate-post-interactions.js
// Generates plausible interaction records (votes/reposts) for
// Sunreach, matching the schema observed in the sample JSON
// (userId, kind, value, timestamps, postId).
//
// Design notes:
// - Two observed kinds: "vote" (value 1 or -1) and "repost" (value always 1).
// - A real app would not let the same user vote twice on the same post, so
//   this generator enforces uniqueness per (userId, postId, kind) — a useful
//   invariant to keep in test data, and also gives you confidence any
//   duplicate you *do* insert later is intentional.
// - Mostly upvotes (matches the ~80/20 skew in the sample), a minority of
//   downvotes, and reposts as a smaller slice than votes overall.
// - updatedAt usually equals createdAt, but occasionally the vote flips
//   (createdAt stays, updatedAt moves later) — a useful edge case: someone
//   who upvoted then changed their mind to a downvote (or vice versa).
// - userId/postId are pulled from real users/posts JSON files when
//   available, and only PUBLISHED posts receive interactions.
//
// Usage:
//   node generate-post-interactions.js [count] [postsJsonPath] [usersJsonPath] > output.json
//   node generate-post-interactions.js 80 posts.json users.json > interactions.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('node_modules/@faker-js/faker');

const TARGET_COUNT = parseInt(process.argv[2] || '60', 10);
const POSTS_PATH = process.argv[3] || 'posts.json';
const USERS_PATH = process.argv[4] || 'users.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadJson(filePath) {
  try {
    const resolved = path.resolve(process.cwd(), filePath);
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (e) {
    return null;
  }
}

const posts = loadJson(POSTS_PATH);
const users = loadJson(USERS_PATH);

// Fail loudly instead of inventing ids that would not exist in the other collections.
if (!Array.isArray(posts) || !Array.isArray(users)) {
  console.error(`Could not load "${POSTS_PATH}" and/or "${USERS_PATH}" (resolved against ${process.cwd()}).`);
  process.exit(1);
}

const POST_IDS = posts.filter((p) => !p.status || p.status === 'published').map((p) => p._id);
const USER_IDS = users.map((u) => u._id).filter(Boolean);

if (!POST_IDS.length || !USER_IDS.length) {
  console.error('Need at least one published post and one user to generate interactions.');
  process.exit(1);
}

function randomTimestamp() {
  return F.date.between({ from: '2026-04-01T00:00:00.000Z', to: '2026-09-19T00:00:00.000Z' });
}

const seen = new Set(); // `${userId}|${postId}|${kind}` — enforce one interaction per user/post/kind
const results = [];

let attempts = 0;
const MAX_ATTEMPTS = TARGET_COUNT * 20;

while (results.length < TARGET_COUNT && attempts < MAX_ATTEMPTS) {
  attempts++;

  const userId = F.helpers.arrayElement(USER_IDS);
  const postId = F.helpers.arrayElement(POST_IDS);
  const kind = F.datatype.boolean(0.78) ? 'vote' : 'repost';
  const key = `${userId}|${postId}|${kind}`;

  if (seen.has(key)) continue; // this user already interacted this way on this post
  seen.add(key);

  const value = kind === 'repost' ? 1 : (F.datatype.boolean(0.75) ? 1 : -1);
  const createdAt = randomTimestamp();

  // ~10% of votes get changed later (e.g. upvote flipped to downvote);
  // reposts are effectively immutable so they never get this treatment.
  const wasEdited = kind === 'vote' && F.datatype.boolean(0.1);
  const updatedAt = wasEdited
    ? new Date(createdAt.getTime() + F.number.int({ min: 1, max: 4000 }) * 60000)
    : createdAt;

  results.push({
    _id: randomHexId(24),
    userId,
    kind,
    value,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    postId,
  });
}

// Sort chronologically, matching how the sample data reads top to bottom.
results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

process.stdout.write(JSON.stringify(results, null, 2));
