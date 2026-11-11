// generate-user-lists.js
// Generates plausible user-list records for Sunreach: the lists a user creates
// to group posts (name, description, visibility, createdByUserId) plus the
// fields the API's ListResponse requires (defaultSort, createdAt, updatedAt).
//
// Design notes:
// - createdAt is spread across 2023-08-01 .. 2026-06-01. updatedAt equals
//   createdAt for ~50% of lists (never edited); otherwise it is later, up to
//   2026-09-19.
// - defaultSort is mostly "manual" (the ordering the app uses when none is
//   requested) with a minority using another sort. Adjust DEFAULT_SORT_POOL
//   below if the backend's enum uses different literals.
// - generate-list-posts.js and generate-saved-lists.js read createdAt from the
//   output of this script so their timestamps never predate their list.
//
// Usage:
//   node generate-user-lists.js [count] [usersJsonPath] > user_lists.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('node_modules/@faker-js/faker');

const N = parseInt(process.argv[2] || '12', 10);
const USERS_PATH = process.argv[3] || 'users.json';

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

const users = loadJson(USERS_PATH) || [];
const USER_IDS = users.map((u) => u._id).filter(Boolean);
if (!USER_IDS.length) USER_IDS.push(...Array.from({ length: 10 }, () => randomHexId(24)));

const LIST_TEMPLATES = [
  ['Read Later', 'Private folder for long-form pieces I want to get back to when I have time.', 'private'],
  ['Daily Commute', 'Transit, bike-share and traffic alerts collected so they\u2019re handy every morning.', 'public'],
  ['Weekend Culture', 'Events, exhibitions and interviews to go through calmly before Saturday.', 'public'],
  ['Local Emergencies', 'Civil protection alerts and cross-checked reports from fire, police and verified neighbors.', 'public'],
  ['Investigations Tracker', 'Dossier of ongoing reporting I need to review and cross-reference with other sources.', 'public'],
  ['Energy & Climate', 'News and analysis on the energy transition, pricing and climate policy.', 'public'],
  ['Active Forums', 'Tracking list for the forums I\u2019m actively participating in.', 'private'],
  ['Sports Highlights', 'Competitions, analysis and standout sports stories.', 'public'],
  ['Civic Tech', 'Local innovation, open government and citizen labs.', 'public'],
  ['Public Health', 'Health alerts, studies and community wellbeing recommendations.', 'public'],
  ['Housing Watch', 'Rent regulation, public housing programs and new development reports.', 'public'],
  ['Deep Dives', 'Longer explainers and data-driven stories worth a second read.', 'private'],
  ['Weather Watch', 'Storm tracking, forecasts and safety advisories for the region.', 'public'],
  ['Newsroom Notes', 'Internal-style bookmarks for sourcing, verification threads and follow-ups.', 'private'],
  ['Neighborhood Digest', 'A rotating shortlist of block-level updates worth sharing with neighbors.', 'public'],
];

const DEFAULT_SORT_POOL = ['manual', 'manual', 'manual', 'manual', 'recent', 'oldest', 'addedRecent'];

function randomCreatedAt() {
  return F.date.between({ from: '2023-08-01T00:00:00.000Z', to: '2026-06-01T00:00:00.000Z' });
}

function randomUpdatedAt(createdAt) {
  if (F.datatype.boolean(0.5)) return createdAt; // never edited after creation
  return F.date.between({ from: createdAt, to: '2026-09-19T00:00:00.000Z' });
}

const usedTitles = new Set();
const results = [];
for (let i = 0; i < N; i++) {
  let template;
  do {
    template = F.helpers.arrayElement(LIST_TEMPLATES);
  } while (usedTitles.has(template[0]) && usedTitles.size < LIST_TEMPLATES.length);
  usedTitles.add(template[0]);

  const [name, description, defaultVisibility] = template;
  const createdAt = randomCreatedAt();
  const updatedAt = randomUpdatedAt(createdAt);
  results.push({
    _id: randomHexId(24),
    name,
    description,
    // Mostly follow the template's natural default, but flip a minority for variety.
    visibility: F.datatype.boolean(0.8) ? defaultVisibility : (defaultVisibility === 'public' ? 'private' : 'public'),
    defaultSort: F.helpers.arrayElement(DEFAULT_SORT_POOL),
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    createdByUserId: F.helpers.arrayElement(USER_IDS),
  });
}

process.stdout.write(JSON.stringify(results, null, 2));
