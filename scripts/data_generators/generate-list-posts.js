// generate-list-posts.js
// Generates plausible list-item records for Sunreach,
// matching the schema observed in the sample (position, addedAt, postId,
// listId, addedByUserId).
//
// Design notes:
// - addedByUserId always matches the list's own createdByUserId, exactly
//   like the sample data (only the list owner adds items to their list).
// - position is 0-based and sequential per list; addedAt goes backwards in
//   time as position increases (position 0 = most recently added), which
//   is the ordering the sample data follows.
// - Every addedAt falls between the list's own createdAt (from
//   user_lists.json) and 2026-09-19, so no item predates its list. Lists
//   without createdAt fall back to 2024-01-01.
// - Each list gets a different, random-sized set of posts (1 to 6 items),
//   never repeating the same post twice within one list.
//
// Usage:
//   node generate-list-posts.js [maxPerList] [listsJsonPath] [postsJsonPath] > list_posts.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('node_modules/@faker-js/faker');

const MAX_PER_LIST = parseInt(process.argv[2] || '6', 10);
const LISTS_PATH = process.argv[3] || 'user_lists.json';
const POSTS_PATH = process.argv[4] || 'posts.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), filePath), 'utf8'));
  } catch (e) {
    return null;
  }
}

const lists = loadJson(LISTS_PATH) || [];
const posts = loadJson(POSTS_PATH) || [];
const POST_IDS = posts.filter((f) => !f.status || f.status === 'published').map((f) => f._id);

if (!lists.length || !POST_IDS.length) {
  console.error('Need at least one list and one published post to generate list items.');
  process.exit(1);
}

const results = [];

for (const list of lists) {
  const itemCount = F.number.int({ min: 1, max: MAX_PER_LIST });
  const usedPosts = new Set();
  const chosenPosts = [];
  let tries = 0;
  while (chosenPosts.length < itemCount && tries < itemCount * 10) {
    tries++;
    const postId = F.helpers.arrayElement(POST_IDS);
    if (usedPosts.has(postId)) continue;
    usedPosts.add(postId);
    chosenPosts.push(postId);
  }

  // Most-recently-added item is position 0; each later position goes
  // further back in time. Timestamps are drawn inside [createdAt, END] and
  // sorted newest-first, so the oldest item never predates the list.
  const from = list.createdAt || '2024-01-01T00:00:00.000Z';
  const dates = chosenPosts
    .map(() => F.date.between({ from, to: '2026-09-19T00:00:00.000Z' }))
    .sort((a, b) => b - a);

  chosenPosts.forEach((postId, position) => {
    results.push({
      _id: randomHexId(24),
      position,
      addedAt: dates[position].toISOString(),
      postId,
      listId: list._id,
      addedByUserId: list.createdByUserId,
    });
  });
}

process.stdout.write(JSON.stringify(results, null, 2));