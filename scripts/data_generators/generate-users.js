// generate-users.js
// Generates plausible user/account records for Sunreach,
// matching the exact schema observed in the sample JSON.
//
// Design goals for this version:
// - All content in English.
// - The vast majority of accounts are "rich" (populated profiles).
// - Within the rich accounts, fields are varied independently (not just
//   rich-vs-empty) so the dataset exercises many different shapes:
//   verified vs not, huge vs tiny stats, avatar-only, cover-only, both,
//   neither, missing website, missing joined date, empty highlights/tags
//   despite being otherwise rich, inactive accounts, long vs short bios,
//   extreme follower counts, etc.
// - passwordHash is now a REAL Argon2id hash (see password-hash.js),
//   compatible with the backend's PasswordHash.recommended(). Every
//   generated user shares the same dev password by default, so you can log
//   in as any of them without hunting for credentials — pass a different
//   password as the 2nd argument if you want, or --per-user for a random
//   one per account (in which case check the printed credentials list).
//
// Usage:
//   node generate-users.js [count] [password] > output.json
//   node generate-users.js 60 "DevPassword123!" > users.json
//   node generate-users.js 60 --per-user > users.json 2> credentials.json

import { fakerEN as F } from '@faker-js/faker';
import { hashPassword } from '../hash_generator/password-hash.js';
import crypto from 'node:crypto';
import { createMediaRegistry } from './media-registry.js';

// Avatars and covers are documents of the backend `media` collection; the
// user only stores the backend URL (see media-registry.js). They are always
// picked from the registry's small FIXED pool of images, so many users share
// the same few files. The pool docs are merged into MEDIA_JSON (default
// media.json), shared with generate-posts.js.
const media = createMediaRegistry();

const N = parseInt(process.argv[2] || '30', 10);
const rawPasswordArg = process.argv[3];
const PER_USER = rawPasswordArg === '--per-user';
const SHARED_PASSWORD = !PER_USER ? (rawPasswordArg || 'DevPassword123!') : null;

function randomDevPassword() {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let body = '';
  for (let i = 0; i < 10; i++) body += alphabet[crypto.randomInt(alphabet.length)];
  return `Dev-${body}!`;
}

const TOPICS = [
  'Urban mobility', 'Climate alerts', 'Community networks', 'Open data',
  'Accessibility', 'Coastal volunteering', 'Maritime alerts', 'Fact-checking',
  'Global coverage', 'Collaborative networks', 'Street culture', 'Emergency response',
  'Public health', 'Energy', 'Public transit', 'Neighborhood safety',
  'Local journalism', 'Citizen science', 'Housing', 'Wildlife & nature',
];

const CITIES_NEIGHBORHOODS = [
  ['London', 'Hackney'], ['New York', 'Brooklyn'], ['Chicago', 'Wicker Park'],
  ['Toronto', 'Kensington Market'], ['Dublin', 'Temple Bar'], ['Sydney', 'Newtown'],
  ['Manchester', 'Northern Quarter'], ['Austin', 'East Side'], ['Seattle', 'Capitol Hill'],
  ['Berlin', 'Kreuzberg'], ['Vancouver', 'Mount Pleasant'], ['Amsterdam', 'De Pijp'],
  ['Melbourne', 'Fitzroy'], ['Boston', 'Jamaica Plain'], ['Denver', 'RiNo'],
];

const ACCOUNT_PREFIXES = [
  'Alert', 'Radio', 'Daily', 'Monitor', 'Frontline', 'Network', 'Forum',
  'Climate', 'Hub', 'Data', 'Culture', 'Mobility', 'Relief', 'Community',
  'Watch', 'Live', 'Signal', 'Grid',
];

const BIO_POOL = [
  'Neighborhood network coordinating safety, weather and mobility reports across the city.',
  'Collaborative, real-time journalism covering summits, urban alerts and live fact-checks.',
  'Community-run station linking coastal neighborhoods through weather and cultural alerts.',
  'Citizen team cross-referencing transit, bike and pedestrian data to flag incidents early.',
  'Neighborhood collective coordinating block-level alerts and tracking public services.',
  'Independent outlet covering local politics, housing and everyday city life.',
  'Volunteer-run emergency dispatch relaying verified alerts in under ten minutes.',
  'Open-data collective visualizing energy, transit and air-quality trends for the region.',
  'Grassroots climate watch tracking flooding, heatwaves and storm response across boroughs.',
  'Cultural collective spotlighting independent music, art and pop-up events citywide.',
];

const HIGHLIGHT_POOL = [
  'Cross-agency alert system integrated with city transit',
  'Volunteer emergency channel with a 6-minute average response',
  'Interactive map of community climate shelters',
  'Citizen reporter network spanning a dozen districts',
  'Weekly open community assemblies',
  'Award-winning accessible transit dashboard',
  'Verified breaking alerts in under 8 minutes',
  'Open-data energy consumption dashboard',
  'Flagship investigative series on housing costs',
  'Live coverage desk for regional emergencies',
];

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function joinedDate() {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
  ];
  const year = F.number.int({ min: 2013, max: 2024 });
  const month = F.helpers.arrayElement(months);
  return { month, year };
}

function makeHandle() {
  const base = F.helpers.arrayElement(ACCOUNT_PREFIXES) + F.word.noun({ length: { min: 4, max: 9 } });
  return base.replace(/[^a-zA-Z0-9]/g, '');
}

function makeDisplayName(handle, rich) {
  if (!rich) return handle;
  return F.helpers.arrayElement([
    `${handle} Network`,
    `${handle} Live`,
    `${handle} Collective`,
    `${handle} Community`,
    handle,
  ]);
}

function makeUser() {
  const userId = randomHexId(24);
  const handle = makeHandle();
  const handleNormalized = handle.toLowerCase();

  // 85% of accounts are "rich" profiles; 15% stay minimal, mirroring a
  // realistic long tail of barely-used accounts while keeping most of the
  // dataset useful for UI/feature testing.
  const rich = F.datatype.boolean(0.85);

  // Independent variation flags, so rich accounts don't all look the same —
  // this is what maximizes test-case coverage.
  const hasAvatar = rich && F.datatype.boolean(0.75);
  const hasCover = rich && F.datatype.boolean(0.7);
  const hasBio = rich && F.datatype.boolean(0.9);
  const hasWebsite = rich && F.datatype.boolean(0.65);
  const hasJoined = rich && F.datatype.boolean(0.9);
  const hasLocation = rich && F.datatype.boolean(0.85);
  const highlightsCount = rich ? F.number.int({ min: 0, max: 4 }) : 0;
  const tagsCount = rich ? F.number.int({ min: 0, max: 4 }) : 0;
  const verified = rich && F.datatype.boolean(0.18);
  const isActive = F.datatype.boolean(0.95);

  // Stats range spans from just-getting-started to well-established, even
  // among rich accounts, to test formatting/edge cases (0, small, huge).
  const statsTier = rich
    ? F.helpers.arrayElement(['starter', 'growing', 'established', 'major'])
    : 'none';
  const statsByTier = {
    none: { following: 0, followers: 0, news: 0, highlights: 0, forumMemberships: 0 },
    starter: {
      following: F.number.int({ min: 0, max: 40 }),
      followers: F.number.int({ min: 0, max: 300 }),
      news: F.number.int({ min: 0, max: 50 }),
      highlights: F.number.int({ min: 0, max: 4 }),
      forumMemberships: F.number.int({ min: 0, max: 5 }),
    },
    growing: {
      following: F.number.int({ min: 40, max: 250 }),
      followers: F.number.int({ min: 300, max: 15000 }),
      news: F.number.int({ min: 50, max: 800 }),
      highlights: F.number.int({ min: 4, max: 15 }),
      forumMemberships: F.number.int({ min: 2, max: 12 }),
    },
    established: {
      following: F.number.int({ min: 100, max: 500 }),
      followers: F.number.int({ min: 15000, max: 80000 }),
      news: F.number.int({ min: 500, max: 2500 }),
      highlights: F.number.int({ min: 10, max: 35 }),
      forumMemberships: F.number.int({ min: 5, max: 18 }),
    },
    major: {
      following: F.number.int({ min: 200, max: 1000 }),
      followers: F.number.int({ min: 80000, max: 300000 }),
      news: F.number.int({ min: 1500, max: 6000 }),
      highlights: F.number.int({ min: 25, max: 80 }),
      forumMemberships: F.number.int({ min: 8, max: 30 }),
    },
  };

  // Avatar and cover come from the fixed pool; avoid the same image for both.
  const avatar = hasAvatar ? media.image() : null;
  const cover = hasCover ? media.image({ exclude: avatar ? [avatar.id] : [] }) : null;

  const record = {
    _id: userId,
    displayName: makeDisplayName(handle, rich),
    handle: `${handle}`,
    avatarUrl: avatar ? avatar.url : null,
    isVerified: verified,
    coverImage: cover ? cover.url : null,
    coverAlt: hasCover
      ? F.helpers.arrayElement([
          'Panoramic city skyline under a cloudy sky.',
          'Newsroom with monitors showing live charts and maps.',
          'Community assembly inside a neighborhood center.',
          'Concert stage lit up at dusk in an urban setting.',
          'Radio studio with microphones facing a city-view window.',
          'Flooded street with volunteers directing traffic.',
        ])
      : '',
    bio: hasBio ? F.helpers.arrayElement(BIO_POOL) : '',
    location: hasLocation
      ? CITIES_NEIGHBORHOODS.map(([c, b]) => `${c} · ${b}`)[
          F.number.int({ min: 0, max: CITIES_NEIGHBORHOODS.length - 1 })
        ]
      : '',
    website: hasWebsite
      ? `${handleNormalized}.${F.helpers.arrayElement(['org', 'coop', 'media', 'com', 'net', 'io'])}`
      : null,
    joined: hasJoined ? joinedDate() : null,
    stats: statsByTier[statsTier],
    reputation: rich ? F.number.int({ min: 0, max: 120 }) : 0,
    highlights: F.helpers.arrayElements(HIGHLIGHT_POOL, highlightsCount),
    tags: F.helpers.arrayElements(TOPICS, tagsCount),
    handleNormalized,
    email: `${handleNormalized}@news-social.local`,
    emailNormalized: `${handleNormalized}@news-social.local`,
    passwordHash: null, // filled in below, after hashing
    isActive,
  };

  return record;
}

async function main() {
  const users = Array.from({ length: N }, makeUser);
  // Deletable test media owned by the first two users, to exercise
  // DELETE /media/{id} (owner -> 204, other user -> 403) without destroying the
  // shared pool. See media-registry.js.
  const sandbox = media.addSandbox(users.map((u) => u._id));
  const mediaInfo = media.flush();
  process.stderr.write(`\n${mediaInfo.added} media docs added -> ${mediaInfo.file} (${mediaInfo.total} total)\n`);
  for (const { ownerId, mediaIds } of sandbox) {
    const owner = users.find((u) => u._id === ownerId);
    process.stderr.write(`Sandbox media owned by ${owner.email}: ${mediaIds.join(', ')}\n`);
  }

  if (PER_USER) {
    const credentials = [];
    for (const user of users) {
      const plain = randomDevPassword();
      user.passwordHash = await hashPassword(plain);
      credentials.push({ email: user.email, password: plain });
    }
    process.stdout.write(JSON.stringify(users, null, 2));
    process.stderr.write(`\n${users.length} users generated with per-user random passwords.\n`);
    process.stderr.write(`Credentials:\n${JSON.stringify(credentials, null, 2)}\n`);
  } else {
    const sharedHash = await hashPassword(SHARED_PASSWORD);
    for (const user of users) user.passwordHash = sharedHash;
    process.stdout.write(JSON.stringify(users, null, 2));
    process.stderr.write(`\n${users.length} users generated. Shared dev password: "${SHARED_PASSWORD}"\n`);
  }
}

main();
