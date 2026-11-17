import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REFERENCE_END_MS = Date.parse('2026-09-19T00:00:00.000Z');
const MAX_PER_LIST = parseInt(process.argv[2] || '6', 10);
const LISTS_PATH = process.argv[3] || 'user_lists.json';
const POSTS_PATH = process.argv[4] || 'posts.json';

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
function idFromNaturalKey(key) { return hashHex(`list-post:${key}`).slice(0, 24); }
function unitFromKey(key) { return parseInt(hashHex(key).slice(0, 8), 16) / 0xffffffff; }
function pickNDeterministic(sortedIds, n, key) {
  const scored = sortedIds.map((id) => ({ id, score: hashHex(`${key}|${id}`) }));
  scored.sort((a, b) => a.score.localeCompare(b.score) || a.id.localeCompare(b.id));
  return scored.slice(0, n).map((x) => x.id).sort();
}

const lists = loadJson(LISTS_PATH) || [];
const posts = loadJson(POSTS_PATH) || [];
const postIds = posts.filter((f) => !f.status || f.status === 'published').map((f) => f._id).filter(Boolean).sort();
if (!lists.length || !postIds.length) {
  console.error('Need at least one list and one published post to generate list items.');
  process.exit(1);
}
const results = [];
for (const list of lists) {
  const naturalListKey = String(list._id ?? `${list.createdByUserId}|${list.name}`);
  const maxForList = Math.min(MAX_PER_LIST, postIds.length);
  const itemCount = 1 + Math.floor(unitFromKey(`count:${naturalListKey}`) * maxForList);
  const chosenPosts = pickNDeterministic(postIds, Math.min(itemCount, maxForList), `posts:${naturalListKey}`);
  const fromMs = Date.parse(list.createdAt || '2024-01-01T00:00:00.000Z');
  const span = Math.max(1, REFERENCE_END_MS - fromMs);
  const dates = chosenPosts.map((postId, i) => new Date(fromMs + Math.floor(unitFromKey(`added:${naturalListKey}|${postId}|${i}`) * span))).sort((a, b) => b - a);
  chosenPosts.forEach((postId, position) => {
    results.push({ _id: idFromNaturalKey(`${naturalListKey}|${postId}|${position}`), position, addedAt: dates[position].toISOString(), postId, listId: list._id, addedByUserId: list.createdByUserId });
  });
}
process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
