// generate-reports.js
// Generates plausible content-report records for app_noticias / Sunreach,
// matching the schema observed in the sample (userId, reason, details,
// status, timestamps, postId).
//
// Usage:
//   node generate-reports.js [count] [postsJsonPath] [usersJsonPath] > reports.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const N = parseInt(process.argv[2] || '15', 10);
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
    return JSON.parse(fs.readFileSync(path.resolve(process.cwd(), filePath), 'utf8'));
  } catch (e) {
    return null;
  }
}

const posts = loadJson(POSTS_PATH) || [];
const users = loadJson(USERS_PATH) || [];
const POST_IDS = posts.filter((f) => !f.status || f.status === 'published').map((f) => f._id);
const USER_IDS = users.map((u) => u._id).filter(Boolean);

if (!POST_IDS.length || !USER_IDS.length) {
  console.error('Need at least one published post and one user to generate reports.');
  process.exit(1);
}

const REASON_DETAILS = {
  misinformation: [
    'The post attributes traffic data to a source that isn\u2019t linked anywhere.',
    'Claims a policy took effect already, but the official date is still weeks away.',
    'Figures don\u2019t match the linked report — looks like a decimal error.',
  ],
  spam: [
    'Same post repeated with an unrelated promotional link.',
    'Account has posted this exact text on multiple unrelated threads.',
    'Looks like an automated posting pattern, not a real update.',
  ],
  harassment: [
    'The text makes personal accusations with no verifiable evidence.',
    'Comment singles out an individual by name in a demeaning way.',
    'Reads as targeted harassment rather than criticism of the story.',
  ],
  hate_speech: [
    'Generalizes about a group in a way that crosses into hate speech.',
    'Uses a slur in the caption that wasn\u2019t flagged by moderation.',
  ],
  violence: [
    'Post appears to encourage confrontation at tomorrow\u2019s gathering.',
    'Includes graphic imagery without a content warning.',
  ],
  other: [
    'Not sure this fits another category, but something feels off about the sourcing.',
    'Possible duplicate account impersonating a verified outlet.',
  ],
};

const STATUS_POOL = ['pending', 'pending', 'reviewing', 'dismissed', 'actioned'];

function randomTimestamp() {
  return F.date.between({ from: '2026-03-01T00:00:00.000Z', to: '2026-09-19T00:00:00.000Z' });
}

const results = [];
for (let i = 0; i < N; i++) {
  const reason = F.helpers.arrayElement(Object.keys(REASON_DETAILS));
  const details = F.helpers.arrayElement(REASON_DETAILS[reason]);
  const status = F.helpers.arrayElement(STATUS_POOL);
  const createdAt = randomTimestamp();
  // Anything past "pending" has been touched by a moderator later on.
  const updatedAt = status === 'pending'
    ? createdAt
    : new Date(createdAt.getTime() + F.number.int({ min: 5, max: 3000 }) * 60000);

  results.push({
    _id: randomHexId(24),
    userId: F.helpers.arrayElement(USER_IDS),
    reason,
    details,
    status,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    postId: F.helpers.arrayElement(POST_IDS),
  });
}

process.stdout.write(JSON.stringify(results, null, 2));
