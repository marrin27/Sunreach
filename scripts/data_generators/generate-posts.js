// generate-posts.js
// Generates plausible post ("news") records for Sunreach,
// matching the exact schema observed in the sample JSON (publicId, type,
// authorId, container, text, attachments, stats, visibility, status,
// timestamps, newsData.pages, opinionData, optional reputation).
//
// Same principles as the users/forums generators:
// - All content in English.
// - Wide variety of field combinations for maximum test-case coverage:
//   posts with/without link attachments, 0-3 media items, 0-3 news "pages",
//   reputation block present/absent with every observed status value,
//   container posted as a user vs. posted inside a forum, stats spanning
//   small/medium/large/viral tiers, status published/draft/removed.
// - authorId/container.id are pulled from a real users JSON file, and forum
//   containers from a real forums JSON file, when available, so all three
//   datasets stay referentially consistent.
//
// Usage:
//   node generate-posts.js [count] [usersJsonPath] [forumsJsonPath] > output.json
//   node generate-posts.js 40 users.json forums.json > posts.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('node_modules/@faker-js/faker');

const N = parseInt(process.argv[2] || '25', 10);
const USERS_PATH = process.argv[3] || 'users.json';
const FORUMS_PATH = process.argv[4] || 'forums.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function randomPublicId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadJsonIds(filePath, field = '_id') {
  try {
    const resolved = path.resolve(process.cwd(), filePath);
    const raw = fs.readFileSync(resolved, 'utf8');
    const data = JSON.parse(raw);
    const ids = data.map((d) => d[field]).filter(Boolean);
    if (ids.length) return ids;
  } catch (e) {
    // fall through
  }
  return null;
}

const USER_IDS = loadJsonIds(USERS_PATH);
const FORUM_IDS = loadJsonIds(FORUMS_PATH);

// Fail loudly instead of inventing ids that would not exist in the other collections.
if (!USER_IDS || !FORUM_IDS) {
  console.error(`Could not load ids from "${USERS_PATH}" and/or "${FORUMS_PATH}" (resolved against ${process.cwd()}).`);
  process.exit(1);
}

function randomImageUrl() {
  const year = 2026;
  const month = String(F.number.int({ min: 1, max: 12 })).padStart(2, '0');
  return `http://localhost:8000/simulated-media/images/${year}/${month}/${randomHexId(32)}.jpg`;
}

function randomVideoUrl() {
  const year = 2026;
  const month = String(F.number.int({ min: 1, max: 12 })).padStart(2, '0');
  return `http://localhost:8000/simulated-media/videos/${year}/${month}/${randomHexId(16)}.mp4`;
}

// [tone, text] pairs spanning a wide range of post styles/categories, so
// generated data exercises many different newsroom "tones" and lengths.
const POST_TEMPLATES = [
  ['Breaking', 'Update | The energy summit in Brussels closes with a preliminary deal to cap gas prices used for power generation. Negotiators say there will be a quarterly review and an emergency clause for winter.'],
  ['', 'McLaren confirms it will keep the Singapore aero package for Austin. Norris said in the press conference the team prefers stability in medium-speed corners over straight-line speed. The garage is already testing a new floor with pressure sensors.'],
  ['Context', 'We just published our special report on short-term rentals: 30 interviews, 12 cross-referenced datasets and interactive visualizations to explain how downtown rents shifted over five years.'],
  ['Live Update', 'Radar update: the cold front is bringing heavy rainfall to the northwest and will push storms further inland overnight. Emergency services are advising against travel on secondary roads.'],
  ['Technology', 'Exclusive: a major platform will test mandatory labels for AI-generated content in Stories. The initial rollout covers 12 countries with live review from regional moderators.'],
  ['Culture', 'The Sounds of the Neighborhood festival adds three more headliners for closing night. Multi-camera streaming and free access to the archive of past sessions will be available.'],
  ['Coverage', 'We are starting hybrid livestream tests from the central press room. Sharing the setup with remote operators and a clean post for local syndication.'],
  ['', 'Pinning the collaborative guide for new alerts. Includes protocols, verification forms and the on-call calendar.'],
  ['', 'Afternoon briefing: weather checks with coastal neighborhoods and coverage of alternative transit options.'],
  ['', 'Open link to the incident dashboard. Added a collaborative layer with a point of contact for each neighborhood to speed up response.'],
  ['', 'Updated checklist of verified sources for tonight\u2019s coverage. Includes direct links to the shared drive and on-call assignments.'],
  ['', 'Sharing an interactive map of neighborhood incidents with layers per district and synced weather alerts.'],
  ['', 'Opening the early shift with power-outage tracking. Added a quick form so the community can report when service is restored.'],
  ['', 'Summary of evacuation protocols reviewed with emergency services. Includes links to emergency kits and community radio stations.'],
  ['Breaking', 'Thread | The regional council approves the electricity price adjustment mechanism. Added an interactive infographic showing the impact by region.'],
  ['', 'New mobility alert: line 6 is reducing frequency for maintenance. Sharing alternatives and an updated map.'],
  ['', 'Live from the citizen coordination center. Local volunteers activate a logistics support network for neighborhoods without power.'],
  ['', 'Opening a collaborative board to collect public questions about the energy plan. Join the shared document and add your questions.'],
  ['', 'Interactive map | How the team adjusted downforce in turn 11. Comparing telemetry from the last two race weekends.'],
  ['', 'The team is testing a new floor with pressure sensors. Sharing a comparative reading of the rear axle versus this morning\u2019s practice session.'],
  ['', 'Updated the incident map with outages expected from the storm. Send geotagged photos through the community app.'],
  ['', 'Volunteers confirm branch removal on University Avenue. Stay cautious of deep puddles.'],
  ['Sports', 'Photo finish at the regional qualifiers: the home team clinches the final spot with a stoppage-time goal. Full highlights and player reactions below.'],
  ['Health', 'City health services open a free flu-shot clinic this weekend at three community centers. No appointment needed, just bring ID.'],
  ['', 'Housing collective publishes a plain-language guide to tenant rights ahead of the new rent regulations taking effect next month.'],
  ['Context', 'Explainer: what the new zoning proposal actually changes for mid-rise housing near transit corridors, in five bullet points.'],
];

const PAGE_SENTENCES = [
  'Additional context on the deal: the preliminary text excludes backup plants and opens a special track for critical imports.',
  'Negotiators note the mechanism will trigger on a blended index and require twice-yearly production audits.',
  'Diplomatic sources expect the final document to include an annex with the investment timeline and regional targets.',
  'The updated telemetry shows a two-tenths gain through the final sector compared with the previous session.',
  'Engineers say the new floor design trades a small amount of top speed for stability under braking.',
  'Local authorities confirmed road closures will remain in place until crews finish clearing debris.',
  'The shelter network reports capacity is at roughly 60%, with three more sites opening by the weekend.',
  'Organizers added a second stage to handle overflow crowds after the first lineup announcement.',
  'The dataset includes rental listings from the past five years, cross-referenced with public transit access.',
  'Moderators say the rollout will expand to additional regions once the initial review period ends.',
  'The volunteer network is coordinating supply drop-offs at four locations across the affected districts.',
  'City officials say the review board will publish its findings within the next two weeks.',
];

function randomPageText(index) {
  return `Page ${index + 1} | ${F.helpers.arrayElement(PAGE_SENTENCES)}`;
}

const LINK_TEMPLATES = [
  ['https://www.iea.org/reports/world-energy-outlook', 'World Energy Outlook', 'iea.org', 'Solar panels under a sunset sky.'],
  ['https://www.who.int/publications/seasonal-flu-guidance', 'Seasonal Flu Guidance', 'who.int', 'Clinic waiting room with informational posters.'],
  ['https://www.census.gov/housing-report', 'National Housing Report', 'census.gov', 'Aerial view of a residential neighborhood.'],
  ['https://www.weather.gov/regional-outlook', 'Regional Weather Outlook', 'weather.gov', 'Satellite image of a storm system.'],
  ['https://www.transit-authority.example/service-updates', 'Service Updates', 'transit-authority.example', 'Subway platform with an arriving train.'],
];

function randomTimestampBase() {
  return F.date.between({ from: '2024-09-01T00:00:00.000Z', to: '2024-11-01T00:00:00.000Z' });
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000).toISOString();
}

function statsForTier(tier) {
  const tiers = {
    small: { likes: [20, 300], commentsRatio: [0.05, 0.12], dislikeRatio: [0.005, 0.03], repostRatio: [0.08, 0.2], viewMultiplier: [8, 20] },
    medium: { likes: [300, 1500], commentsRatio: [0.04, 0.1], dislikeRatio: [0.005, 0.025], repostRatio: [0.1, 0.25], viewMultiplier: [15, 40] },
    large: { likes: [1500, 3000], commentsRatio: [0.04, 0.09], dislikeRatio: [0.005, 0.02], repostRatio: [0.12, 0.3], viewMultiplier: [30, 80] },
    viral: { likes: [3000, 9000], commentsRatio: [0.03, 0.08], dislikeRatio: [0.003, 0.015], repostRatio: [0.15, 0.35], viewMultiplier: [50, 150] },
  };
  const cfg = tiers[tier];
  const likes = F.number.int({ min: cfg.likes[0], max: cfg.likes[1] });
  const comments = Math.round(likes * F.number.float({ min: cfg.commentsRatio[0], max: cfg.commentsRatio[1] }));
  const dislikes = Math.round(likes * F.number.float({ min: cfg.dislikeRatio[0], max: cfg.dislikeRatio[1] }));
  const reposts = Math.round(likes * F.number.float({ min: cfg.repostRatio[0], max: cfg.repostRatio[1] }));
  const views = Math.round(likes * F.number.float({ min: cfg.viewMultiplier[0], max: cfg.viewMultiplier[1] }));
  return { likes, dislikes, comments, reposts, views };
}

function randomReputation(baseDate) {
  // ~55% of posts carry a reputation block; when present, every observed
  // status value gets exercised, score can be null or a number, and
  // isProspective only appears (as true) part of the time — matching how
  // the sample data behaves.
  const status = F.helpers.arrayElement(['verified', 'disputed', 'developing', 'false', 'pending']);
  const score = status === 'pending' && F.datatype.boolean(0.5)
    ? null
    : F.number.int({ min: 0, max: 130 });
  const updated = F.date.between({ from: baseDate, to: '2026-09-20T00:00:00.000Z' });
  const rep = {
    score,
    status,
    updatedAt: updated.toISOString().replace('Z', '000+00:00'),
  };
  if (F.datatype.boolean(0.4)) rep.isProspective = true;
  return rep;
}

function randomMedia(count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const isVideo = F.datatype.boolean(0.15);
    const item = isVideo
      ? { type: 'video', url: randomVideoUrl() }
      : { type: 'image', url: randomImageUrl(), alt: F.datatype.boolean(0.4) ? F.lorem.sentence(4) : '' };
    // Mirror a quirk seen in the real seed data: the first media item
    // sometimes has no _id while later ones do.
    if (!(i === 0 && F.datatype.boolean(0.4))) item._id = randomHexId(24);
    items.push(item);
  }
  return items;
}

function randomLinks() {
  const [url, title, siteName, imageAlt] = F.helpers.arrayElement(LINK_TEMPLATES);
  return [
    {
      _id: randomHexId(24),
      url,
      title,
      image: randomImageUrl(),
      imageAlt,
      siteName,
    },
  ];
}

function randomPages(baseDate) {
  const count = F.datatype.boolean(0.3) ? F.number.int({ min: 1, max: 3 }) : 0;
  const pages = [];
  for (let i = 0; i < count; i++) {
    const pageDate = new Date(baseDate.getTime() + (i + 1) * 3 * 60000);
    pages.push({
      _id: randomHexId(24),
      text: randomPageText(i),
      attachments: {
        links: [],
        media: F.datatype.boolean(0.4) ? randomMedia(1) : [],
      },
      tone: 'Page',
      createdAt: pageDate.toISOString(),
      updatedAt: pageDate.toISOString(),
      publishedAt: pageDate.toISOString(),
    });
  }
  return pages;
}

function makePost() {
  const baseDate = randomTimestampBase();
  const authorId = F.helpers.arrayElement(USER_IDS);

  // ~30% of posts live inside a forum/community rather than directly on
  // the author's own timeline.
  const inForum = F.datatype.boolean(0.3);
  const container = inForum
    ? { type: 'forum', id: F.helpers.arrayElement(FORUM_IDS) }
    : { type: 'user', id: authorId };

  const [tone, text] = F.helpers.arrayElement(POST_TEMPLATES);

  const mediaCount = F.number.int({ min: 0, max: 3 });
  const hasLinks = mediaCount === 0 && F.datatype.boolean(0.5); // avoid link+media clutter most of the time

  const tier = F.helpers.arrayElement(['small', 'medium', 'large', 'viral']);
  const status = F.helpers.arrayElement(['published', 'published', 'published', 'published', 'draft', 'removed']);

  const record = {
    _id: randomHexId(24),
    publicId: randomPublicId(),
    type: 'news',
    authorId,
    container,
    text,
    attachments: {
      links: hasLinks ? randomLinks() : [],
      media: mediaCount > 0 ? randomMedia(mediaCount) : [],
    },
    stats: statsForTier(tier),
    visibility: { scope: 'global' },
    status,
    publishedAt: status === 'draft' ? null : baseDate.toISOString(),
    updatedAt: baseDate.toISOString(),
    newsData: {
      tone,
      pages: randomPages(baseDate),
    },
    opinionData: null,
  };

  const reputation = randomReputation(baseDate);
  if (reputation) record.reputation = reputation;

  return record;
}

const posts = Array.from({ length: N }, makePost);
process.stdout.write(JSON.stringify(posts, null, 2));
