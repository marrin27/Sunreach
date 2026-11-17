// generate-list-follows.js
// Generates plausible follows records for Sunreach,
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

import fs from 'node:fs';
import path from 'node:path';
import { fakerEN as F } from '@faker-js/faker';

const MAX_FOLLOWERS = parseInt(process.argv[2] || '6', 6);
const USERS_PATH = process.argv[3] || 'users.json';

function loadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), filePath), 'utf8'));
  } catch (e) {
    return null;
  }
}

const users = loadJson(USERS_PATH) || [];

if (!users.length) {
  console.error('Need at least one user to generate follows.');
  process.exit(1);
}

const results = [];

for (const user of users) {
  const itemCount = F.number.int({ min: 1, max: MAX_FOLLOWERS }) + 1;
  const usedUsers = new Set();
  const chosenUsers = [];
  let tries = 0;
  while (chosenUsers.length < itemCount && tries < itemCount * 10) {
    tries++;
    const userId = F.helpers.arrayElement(users.map((u) => u._id));
    if (usedUsers.has(userId)) continue;
    usedUsers.add(userId);
    chosenUsers.push(userId);
  }

  const followedId = chosenUsers.pop();

  // Most-recently-added item is position 0; each later position goes
  // further back in time. Timestamps are drawn inside [createdAt, END] and
  // sorted newest-first, so the oldest item never predates the list.
  const dates = chosenUsers
    .map(() => F.date.between({ from, to: '2026-09-19T00:00:00.000Z' }))
    .sort((a, b) => b - a);

  chosenUsers.forEach((userId, position) => {
    results.push({
      _id: randomHexId(24),
      followerId: userId,
      followedId: followedId,
      createdAt: dates[position].toISOString(),

    });
  });
}

process.stdout.write(JSON.stringify(results, null, 2));