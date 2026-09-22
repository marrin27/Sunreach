// generate-forums.js
// Generates plausible forum/community records for app_noticias / Sunreach,
// matching the exact schema observed in the sample JSON (title, description,
// routeSlug, banner, createdAt, memberCount, discussionCount, tabs, rules,
// bannedProfiles, createdByUserId).
//
// Same principles as generate-users.js:
// - All content in English.
// - Wide variety of field combinations to exercise many test cases (banner
//   present/missing, banned profiles present/empty, 1-3 tabs, different
//   rule-set lengths, member/discussion counts from tiny to huge, creation
//   dates spread across years).
// - createdByUserId is pulled from a real users JSON file (previously
//   generated) when available, so the two datasets reference each other
//   consistently. Falls back to random Mongo-style ids otherwise.
//
// Usage:
//   node generate-forums.js [count] [usersJsonPath] > output.json
//   node generate-forums.js 25 usuarios_generados.json > forums.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const N = parseInt(process.argv[2] || '15', 10);
const USERS_PATH = process.argv[3] || 'users.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadUserIds() {
  try {
    const resolved = path.resolve(process.cwd(), USERS_PATH);
    const raw = fs.readFileSync(resolved, 'utf8');
    const users = JSON.parse(raw);
    const ids = users.map((u) => u._id).filter(Boolean);
    if (ids.length) return ids;
  } catch (e) {
    // fall through to synthetic ids
  }
  return Array.from({ length: 20 }, () => randomHexId(24));
}

const USER_IDS = loadUserIds();

function randomImageUrl() {
  const year = 2026;
  const month = String(F.number.int({ min: 1, max: 12 })).padStart(2, '0');
  return `http://localhost:8000/simulated-media/images/${year}/${month}/${randomHexId(32)}.jpg`;
}

const TAB_POOL = ['for-you', 'national', 'international', 'society', 'culture', 'sports'];

// [title, description, bannerAlt] triples, covering a wide range of forum
// themes so generated data exercises many different UI/content shapes.
const FORUM_TEMPLATES = [
  [
    'Real-time urban alerts',
    'Coordinated network for reporting traffic closures, neighborhood incidents and essential service outages across every district.',
    'Illuminated traffic control board glowing at night.',
  ],
  [
    'Everyday economy & consumer watch',
    'Shared tracking of prices, responsible consumption and shifting energy tariffs that affect daily life.',
    'Person reviewing economic charts on a tablet.',
  ],
  [
    'Extreme weather & emergencies',
    'Channel for weather alerts, safe routes and damage reports following storms.',
    'Storm clouds gathering over a coastal city.',
  ],
  [
    'Urban mobility & transit',
    'Open discussion tracking transit line changes, service cuts and sustainable mobility plans.',
    'Busy urban intersection with traffic and light signals.',
  ],
  [
    'International affairs',
    'Collaborative coverage of summits, multilateral agreements and developments affecting the region.',
    'Conference room with people seated around a round table.',
  ],
  [
    'Safer neighborhoods',
    'Collaborative map of incidents, safety alerts and neighborhood support routes.',
    'Illuminated city map spread across a work table.',
  ],
  [
    'Local culture & events',
    'Shared calendar of festivals, exhibitions and cultural gatherings with schedule verification.',
    'Stage lit up for a cultural event.',
  ],
  [
    'Community sports',
    'Coverage of local leagues, neighborhood clubs and grassroots sporting events with citizen participation.',
    'Floodlit sports field at dusk.',
  ],
  [
    'Public interest investigations',
    'Space for sharing findings, open documents and collaborative verification processes.',
    'Desk covered in documents and laptops during an investigation.',
  ],
  [
    'Housing & the city',
    'Conversation on rents, public housing and reports on new urban developments.',
    'Residential apartment blocks in an urban neighborhood.',
  ],
  [
    'Public health & wellbeing',
    'Daily digests of campaigns, health alerts and verified community resources.',
    'Healthcare workers walking through a hospital corridor.',
  ],
  [
    'Local innovation',
    'Best practices in civic innovation, technology pilots and citizen labs.',
    'Table with tech prototypes and open laptops.',
  ],
  [
    'Elite sports',
    'Cross-coverage of international competitions, performance analysis and match schedules.',
    'Floodlit stadium during a live competition.',
  ],
  [
    'Education & schools',
    'Parents, teachers and students sharing updates on local schools, funding and policy changes.',
    'Classroom with students working at their desks.',
  ],
  [
    'Small business & local economy',
    'Support network for independent shops and local entrepreneurs sharing resources and foot-traffic reports.',
    'Storefront of a small independent shop on a busy street.',
  ],
  [
    'Wildlife & green spaces',
    'Tracking urban wildlife sightings, park maintenance and community rewilding projects.',
    'Park pathway lined with trees in early morning light.',
  ],
  [
    'Tech & digital rights',
    'Discussion of local tech policy, data privacy and digital access initiatives.',
    'Close-up of a laptop screen displaying code.',
  ],
  [
    'Arts & independent media',
    'Spotlight on independent creators, zines, galleries and grassroots publishing.',
    'Gallery wall lined with framed artwork.',
  ],
];

function ruleSet(title) {
  const lower = title.toLowerCase();
  const all = [
    `Post verifiable content related to ${lower}.`,
    'Use respectful language in opinions and replies.',
    'Avoid duplicates; add new context before posting.',
    'Do not share personal data or sensitive information.',
    'Include sources when stating relevant figures or facts.',
    'Do not use misleading or out-of-context headlines.',
    'Clearly mark a post when it is an update to a previous one.',
    'No spam, self-promotion or unrelated links.',
    'Stay on topic — off-topic posts may be removed.',
  ];
  // Vary rule-set length (5 to all of them) for coverage.
  const count = F.number.int({ min: 5, max: all.length });
  return all.slice(0, count);
}

function randomBannedProfiles() {
  // Most forums have none; a minority have 1-3 banned handles, to test
  // that the UI/API handles a populated array correctly.
  if (!F.datatype.boolean(0.15)) return [];
  const count = F.number.int({ min: 1, max: 3 });
  return Array.from({ length: count }, () => `@${F.internet.username().replace(/[^a-zA-Z0-9]/g, '')}`);
}

function randomCreatedAt() {
  const date = F.date.between({ from: '2022-06-01T00:00:00.000Z', to: '2026-06-01T00:00:00.000Z' });
  return date.toISOString();
}

function makeForum(usedTitles) {
  let template;
  do {
    template = F.helpers.arrayElement(FORUM_TEMPLATES);
  } while (usedTitles.has(template[0]) && usedTitles.size < FORUM_TEMPLATES.length);
  usedTitles.add(template[0]);

  const [title, description, defaultAlt] = template;
  const hasBanner = F.datatype.boolean(0.85);
  const tabCount = F.number.int({ min: 1, max: 3 });

  // Forum "size" tiers for realistic, varied member/discussion counts.
  const sizeTier = F.helpers.arrayElement(['new', 'small', 'medium', 'large']);
  const sizeRanges = {
    new: { members: [10, 300], discussions: [0, 15] },
    small: { members: [300, 1500], discussions: [10, 60] },
    medium: { members: [1500, 5000], discussions: [40, 150] },
    large: { members: [5000, 20000], discussions: [100, 500] },
  };
  const [mMin, mMax] = sizeRanges[sizeTier].members;
  const [dMin, dMax] = sizeRanges[sizeTier].discussions;

  return {
    _id: randomHexId(24),
    title,
    description,
    routeSlug: title.toLowerCase().split(' ').join('+'),
    bannerUrl: hasBanner ? randomImageUrl() : null,
    bannerAlt: hasBanner ? defaultAlt : '',
    createdAt: randomCreatedAt(),
    memberCount: F.number.int({ min: mMin, max: mMax }),
    discussionCount: F.number.int({ min: dMin, max: dMax }),
    tabs: F.helpers.arrayElements(TAB_POOL, tabCount),
    rules: ruleSet(title),
    bannedProfiles: randomBannedProfiles(),
    createdByUserId: F.helpers.arrayElement(USER_IDS),
  };
}

const usedTitles = new Set();
const forums = Array.from({ length: N }, () => makeForum(usedTitles));
process.stdout.write(JSON.stringify(forums, null, 2));
