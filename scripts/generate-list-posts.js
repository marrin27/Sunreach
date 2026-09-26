// generate-list-feeds.js
// Generates plausible list-item records for app_noticias / Sunreach,
// matching the schema observed in the sample (position, addedAt, feedId,
// listId, addedByUserId).
//
// Design notes:
// - addedByUserId always matches the list's own createdByUserId, exactly
//   like the sample data (only the list owner adds items to their list).
// - position is 0-based and sequential per list; addedAt goes backwards in
//   time as position increases (position 0 = most recently added), which
//   is the ordering the sample data follows.
// - Each list gets a different, random-sized set of feeds (1 to 6 items),
//   never repeating the same feed twice within one list.
//
// Usage:
//   node generate-list-feeds.js [maxPerList] [listsJsonPath] [feedsJsonPath] > list_feeds.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const MAX_PER_LIST = parseInt(process.argv[2] || '6', 10);
const LISTS_PATH = process.argv[3] || 'user_lists.json';
const FEEDS_PATH = process.argv[4] || 'posts.json';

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
const feeds = loadJson(FEEDS_PATH) || [];
const FEED_IDS = feeds.filter((f) => !f.status || f.status === 'published').map((f) => f._id);

if (!lists.length || !FEED_IDS.length) {
  console.error('Need at least one list and one published post to generate list items.');
  process.exit(1);
}

const results = [];

for (const list of lists) {
  const itemCount = F.number.int({ min: 1, max: MAX_PER_LIST });
  const usedFeeds = new Set();
  const chosenFeeds = [];
  let tries = 0;
  while (chosenFeeds.length < itemCount && tries < itemCount * 10) {
    tries++;
    const feedId = F.helpers.arrayElement(FEED_IDS);
    if (usedFeeds.has(feedId)) continue;
    usedFeeds.add(feedId);
    chosenFeeds.push(feedId);
  }

  // Most-recently-added item is position 0; each earlier position goes
  // further back in time.
  let cursor = F.date.between({ from: '2024-01-01T00:00:00.000Z', to: '2026-09-19T00:00:00.000Z' });

  chosenFeeds.forEach((feedId, position) => {
    results.push({
      _id: randomHexId(24),
      position,
      addedAt: cursor.toISOString(),
      feedId,
      listId: list._id,
      addedByUserId: list.createdByUserId,
    });
    // Step further back in time for the next (older) position.
    cursor = new Date(cursor.getTime() - F.number.int({ min: 30, max: 60 * 24 }) * 60000);
  });
}

process.stdout.write(JSON.stringify(results, null, 2));