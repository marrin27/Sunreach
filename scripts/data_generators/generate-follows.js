import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REFERENCE_END_MS = Date.parse('2026-09-19T00:00:00.000Z');
const START_MS = Date.parse('2024-01-01T00:00:00.000Z');
const USERS_PATH = process.argv[2] || 'users.json';

function loadJson(filePath) {
  try {
    let b = fs.readFileSync(path.resolve(process.cwd(), filePath));
    let s;
    if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) s = b.toString('utf16le').replace(/^\uFEFF/, '');
    else s = b.toString('utf8').replace(/^\uFEFF/, '');
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function hashHex(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}
function idFromNaturalKey(key) {
  return hashHex(`follow:${key}`).slice(0, 24);
}
function unitFromKey(key) {
  return parseInt(hashHex(key).slice(0, 8), 16) / 0xffffffff;
}
function pickNDeterministic(candidates, n, key) {
  const scored = candidates.map((id) => ({ id, score: hashHex(`${key}|${id}`) }));
  scored.sort((a, b) => a.score.localeCompare(b.score) || a.localeCompare(b));
  return scored.slice(0, n).map((x) => x.id);
}

const users = loadJson(USERS_PATH);
if (!Array.isArray(users) || users.length < 2) {
  console.error('Need at least two users to generate follows.');
  process.exit(1);
}
const userIds = users.map((u) => u._id).filter(Boolean).sort();

const results = [];
for (const followerId of userIds) {
  const candidates = userIds.filter((id) => id !== followerId); // no self-follow
  const maxN = Math.min(5, candidates.length);
  const count = 1 + Math.floor(unitFromKey(`follow-count:${followerId}`) * maxN); // >=1
  const chosen = pickNDeterministic(candidates, count, `follow-pick:${followerId}`);
  for (const followedId of chosen) {
    const naturalKey = `${followerId}|${followedId}`;
    const ms = START_MS + Math.floor(unitFromKey(`follow-at:${naturalKey}`) * Math.max(1, REFERENCE_END_MS - START_MS));
    results.push({
      _id: idFromNaturalKey(naturalKey),
      followerId,
      followedId,
      createdAt: new Date(ms).toISOString(),
    });
  }
}
// deterministic order
results.sort((a, b) => a.followerId.localeCompare(b.followerId) || a.followedId.localeCompare(b.followedId));
process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
