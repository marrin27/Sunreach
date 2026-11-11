// generate-saved-lists.js
// Generates plausible "saved list" records for Sunreach: the join collection
// that connects a user with the PUBLIC lists (from user_lists.json) that they
// have saved/followed, so they show up in their library.
//
// Schema (same conventions as the other collections):
//   { _id, savedAt, listId, userId }
//
// Design notes:
// - Only lists with visibility "public" can be saved. Private lists are never
//   referenced, so the dataset stays referentially and semantically valid.
// - A user never saves their own list (the owner already has it; saving it
//   would be redundant). Check: userId !== list.createdByUserId.
// - Uniqueness per (userId, listId), mirroring a real unique index: a user
//   saves a given list at most once.
// - Variety for test coverage:
//   * ~35% of users have zero saved lists (empty "Saved" tab case).
//   * Of the rest, a mix of light users (1-2), regular (3-5) and power users
//     (6+, capped by how many public lists exist).
//   * List popularity is skewed (some lists are saved by many users, others
//     by almost nobody, and a few by none) via per-list weights.
// - savedAt is spread across max(list.createdAt, 2024-01-01) .. 2026-09-19, so a
//   list is never saved before it existed. Per user, records are written newest-first so
//   the order matches how a "recently saved" view would read.
// - Whatever the weights, the output is sorted by (userId order, savedAt desc)
//   so that diffs between runs are easy to eyeball.
//
// Usage:
//   node generate-saved-lists.js [maxPerUser] [listsJsonPath] [usersJsonPath] > saved_lists.json
//   node generate-saved-lists.js 8 user_lists.json users.json > saved_lists.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('node_modules/@faker-js/faker');

const MAX_PER_USER = parseInt(process.argv[2] || '8', 10);
const LISTS_PATH = process.argv[3] || 'user_lists.json';
const USERS_PATH = process.argv[4] || 'users.json';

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

const lists = loadJson(LISTS_PATH);
const users = loadJson(USERS_PATH);

// Fail loudly instead of inventing ids that would not exist in the other collections.
if (!Array.isArray(lists) || !Array.isArray(users)) {
  console.error(`Could not load "${LISTS_PATH}" and/or "${USERS_PATH}" (resolved against ${process.cwd()}).`);
  process.exit(1);
}

const PUBLIC_LISTS = lists.filter((l) => l.visibility === 'public');
const USER_IDS = users.map((u) => u._id).filter(Boolean);

if (!PUBLIC_LISTS.length || !USER_IDS.length) {
  console.error('Need at least one public list and one user to generate saved lists.');
  process.exit(1);
}

// Skewed popularity: each public list gets a weight. Weight 0 means nobody
// saves it (a useful "public but unsaved" case); high weights make a list
// that a lot of users have saved.
const WEIGHT_POOL = [0, 1, 1, 2, 3, 5, 8, 12];
const weightByList = new Map(PUBLIC_LISTS.map((l) => [l._id, F.helpers.arrayElement(WEIGHT_POOL)]));
// Guarantee at least one list is saveable.
if (![...weightByList.values()].some((w) => w > 0)) weightByList.set(PUBLIC_LISTS[0]._id, 1);

function pickWeighted(candidates) {
  const total = candidates.reduce((sum, l) => sum + weightByList.get(l._id), 0);
  if (total <= 0) return null;
  let roll = Math.random() * total;
  for (const l of candidates) {
    roll -= weightByList.get(l._id);
    if (roll < 0) return l;
  }
  return candidates[candidates.length - 1];
}

function savedCountForUser(available) {
  if (!available) return 0;
  if (F.datatype.boolean(0.35)) return 0; // users with nothing saved
  const tier = F.helpers.arrayElement(['light', 'light', 'regular', 'regular', 'power']);
  const ranges = { light: [1, 2], regular: [3, 5], power: [6, MAX_PER_USER] };
  const [min, max] = ranges[tier];
  const hi = Math.max(min, Math.min(max, MAX_PER_USER));
  return Math.min(F.number.int({ min: Math.min(min, hi), max: hi }), available);
}

const WINDOW_START = new Date('2024-01-01T00:00:00.000Z');

function randomSavedAt(list) {
  const created = list.createdAt ? new Date(list.createdAt) : WINDOW_START;
  const from = created > WINDOW_START ? created : WINDOW_START;
  return F.date.between({ from, to: '2026-09-19T00:00:00.000Z' });
}

const results = [];

for (const userId of USER_IDS) {
  // Public lists this user could save: not their own.
  let candidates = PUBLIC_LISTS.filter((l) => l.createdByUserId !== userId && weightByList.get(l._id) > 0);
  const count = savedCountForUser(candidates.length);

  const chosen = [];
  while (chosen.length < count && candidates.length) {
    const list = pickWeighted(candidates);
    if (!list) break;
    chosen.push(list);
    candidates = candidates.filter((l) => l._id !== list._id); // unique per (userId, listId)
  }

  const userRecords = chosen.map((list) => ({
    _id: randomHexId(24),
    savedAt: randomSavedAt(list).toISOString(),
    listId: list._id,
    userId,
  }));

  userRecords.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt)); // newest first
  results.push(...userRecords);
}

process.stdout.write(JSON.stringify(results, null, 2));
