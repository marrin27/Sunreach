// generate-user-lists.js
// Generates plausible saved-list records for app_noticias / Sunreach,
// matching the schema observed in the sample (name, description,
// visibility, createdByUserId).
//
// Usage:
//   node generate-user-lists.js [count] [usersJsonPath] > user_lists.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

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

function randomCreatedAt() {
  return F.date.between({ from: '2023-08-01T00:00:00.000Z', to: '2026-06-01T00:00:00.000Z' }).toISOString();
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
  results.push({
    _id: randomHexId(24),
    name,
    description,
    // Mostly follow the template's natural default, but flip a minority for variety.
    visibility: F.datatype.boolean(0.8) ? defaultVisibility : (defaultVisibility === 'public' ? 'private' : 'public'),
    createdByUserId: F.helpers.arrayElement(USER_IDS),
  });
}

process.stdout.write(JSON.stringify(results, null, 2));
