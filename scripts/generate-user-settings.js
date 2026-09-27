// generate-user-settings.js
// Generates plausible per-user settings records for app_noticias / Sunreach,
// matching the schema observed in the sample (locale, theme,
// notificationDelivery, userId).
//
// One settings row per user by default. Locale is mostly English variants
// (matching the "everything in English" content direction) with a handful
// of other locales mixed in to exercise i18n edge cases.
//
// Usage:
//   node generate-user-settings.js [usersJsonPath] > user_settings.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const USERS_PATH = process.argv[2] || 'users.json';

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
if (!users.length) {
  console.error('Need at least one user to generate settings.');
  process.exit(1);
}

const LOCALE_POOL = ['en', 'en', 'en', 'en', 'en-US', 'en-GB', 'es', 'fr', 'de'];
const THEME_POOL = ['system', 'system', 'light', 'dark'];
const DELIVERY_POOL = ['in-app', 'in-app', 'email', 'push', 'none'];

const results = users.map((u) => ({
  _id: randomHexId(24),
  locale: F.helpers.arrayElement(LOCALE_POOL),
  theme: F.helpers.arrayElement(THEME_POOL),
  notificationDelivery: F.helpers.arrayElement(DELIVERY_POOL),
  userId: u._id,
}));

process.stdout.write(JSON.stringify(results, null, 2));
