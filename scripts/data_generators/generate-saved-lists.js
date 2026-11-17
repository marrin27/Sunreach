import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REFERENCE_END_MS = Date.parse('2026-09-19T00:00:00.000Z');
const MAX_PER_USER = parseInt(process.argv[2] || '8', 10);
const LISTS_PATH = process.argv[3] || 'user_lists.json';
const USERS_PATH = process.argv[4] || 'users.json';

function loadJson(filePath) {
  try {
    let b = fs.readFileSync(path.resolve(process.cwd(), filePath));
    let s;
    if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) s = b.toString('utf16le').replace(/^\uFEFF/, '');
    else if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) { const sw = Buffer.allocUnsafe(b.length - 2); for (let i = 2; i < b.length; i += 2) { sw[i - 2] = b[i + 1]; sw[i - 1] = b[i]; } s = sw.toString('utf16le'); }
    else s = b.toString('utf8').replace(/^\uFEFF/, '');
    return JSON.parse(s);
  } catch {
    return null;
  }
}
function hashHex(input) { return crypto.createHash('sha256').update(String(input)).digest('hex'); }
function idFromNaturalKey(key) { return hashHex(`saved-list:${key}`).slice(0, 24); }
function unitFromKey(key) { return parseInt(hashHex(key).slice(0, 8), 16) / 0xffffffff; }
function pickNDeterministic(candidates, n, key) {
  const scored = candidates.map((item) => ({ item, score: hashHex(`${key}|${item._id}`) }));
  scored.sort((a, b) => a.score.localeCompare(b.score) || String(a.item._id).localeCompare(String(b.item._id)));
  return scored.slice(0, n).map((x) => x.item);
}
const lists = loadJson(LISTS_PATH);
const users = loadJson(USERS_PATH);
if (!Array.isArray(lists) || !Array.isArray(users)) {
  console.error(`Could not load "${LISTS_PATH}" and/or "${USERS_PATH}" (resolved against ${process.cwd()}).`);
  process.exit(1);
}
const publicLists = lists.filter((l) => l.visibility === 'public').slice().sort((a, b) => String(a._id).localeCompare(String(b._id)));
const userIds = users.map((u) => u._id).filter(Boolean).sort();
if (!publicLists.length || !userIds.length) { console.error('Need at least one public list and one user to generate saved lists.'); process.exit(1); }
const WINDOW_START_MS = Date.parse('2024-01-01T00:00:00.000Z');
function savedCountForUser(userId, available) {
  if (!available) return 0;
  if (unitFromKey(`saved-empty:${userId}`) < 0.35) return 0;
  const tiers = ['light', 'light', 'regular', 'regular', 'power'];
  const tier = tiers[Math.floor(unitFromKey(`saved-tier:${userId}`) * tiers.length)];
  const ranges = { light: [1, 2], regular: [3, 5], power: [6, MAX_PER_USER] };
  const [min, max] = ranges[tier];
  const hi = Math.max(min, Math.min(max, MAX_PER_USER, available));
  const count = min + Math.floor(unitFromKey(`saved-count:${userId}`) * (hi - min + 1));
  return Math.min(count, available);
}
function savedAtFor(userId, list) {
  const createdMs = list.createdAt ? Date.parse(list.createdAt) : WINDOW_START_MS;
  const fromMs = Math.max(createdMs, WINDOW_START_MS);
  const span = Math.max(1, REFERENCE_END_MS - fromMs);
  const ms = fromMs + Math.floor(unitFromKey(`saved-at:${userId}|${list._id}`) * span);
  return new Date(ms).toISOString();
}
const results = [];
for (const userId of userIds) {
  const candidates = publicLists.filter((l) => l.createdByUserId !== userId);
  const count = savedCountForUser(userId, candidates.length);
  if (!count) continue;
  const chosen = pickNDeterministic(candidates, count, `saved-pick:${userId}`);
  const userRecords = chosen.map((list) => ({ _id: idFromNaturalKey(`${userId}|${list._id}`), savedAt: savedAtFor(userId, list), listId: list._id, userId }));
  userRecords.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt) || String(a._id).localeCompare(String(b._id)));
  results.push(...userRecords);
}
process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
