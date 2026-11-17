import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const REFERENCE_END_MS = Date.parse('2026-09-19T00:00:00.000Z');
const CREATED_FROM_MS = Date.parse('2023-08-01T00:00:00.000Z');
const CREATED_TO_MS = Date.parse('2026-06-01T00:00:00.000Z');

const N = parseInt(process.argv[2] || '12', 10);
const USERS_PATH = process.argv[3] || 'users.json';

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

function hashHex(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}
function idFromNaturalKey(key) { return hashHex(`user-list:${key}`).slice(0, 24); }
function unitFromKey(key) { return parseInt(hashHex(key).slice(0, 8), 16) / 0xffffffff; }
function pickByUnit(list, unit) { const idx = Math.min(list.length - 1, Math.floor(unit * list.length)); return list[idx]; }
function dateBetween(key, fromMs, toMs) { const ms = fromMs + Math.floor(unitFromKey(key) * Math.max(1, toMs - fromMs)); return new Date(ms).toISOString(); }

const users = loadJson(USERS_PATH) || [];
const userIds = users.map((u) => u._id).filter(Boolean).sort();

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
const VALID_SORTS = new Set(['manual', 'recent', 'oldest', 'addedRecent', 'addedFirst', 'popular']);

const selectedTemplates = LIST_TEMPLATES.slice(0, Math.min(N, LIST_TEMPLATES.length));
const results = selectedTemplates.map((template, index) => {
  const [name, description, defaultVisibility] = template;
  const createdByUserId = userIds[index % userIds.length];
  const naturalKey = `${createdByUserId}|${name}`;
  const _id = idFromNaturalKey(naturalKey);
  const createdAt = dateBetween(`created:${naturalKey}`, CREATED_FROM_MS, CREATED_TO_MS);
  const neverEdited = unitFromKey(`edited:${naturalKey}`) < 0.5;
  const updatedAt = neverEdited ? createdAt : dateBetween(`updated:${naturalKey}`, Date.parse(createdAt), REFERENCE_END_MS);
  const visibility = unitFromKey(`visibility:${naturalKey}`) < 0.8 ? defaultVisibility : (defaultVisibility === 'public' ? 'private' : 'public');
  let defaultSort = pickByUnit(DEFAULT_SORT_POOL, unitFromKey(`sort:${naturalKey}`));
  if (!VALID_SORTS.has(defaultSort)) defaultSort = 'manual';
  return { _id, name, description, visibility, defaultSort, createdAt, updatedAt, createdByUserId };
});

process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
