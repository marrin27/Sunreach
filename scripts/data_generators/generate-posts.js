// generate-posts.js
// Generates plausible post ("news") records for Sunreach,
// matching the exact schema observed in the sample JSON (publicId, type,
// authorId, container, text, attachments, stats, visibility, status,
// timestamps, newsData.pages, opinionData, optional reputation).
//
// Every news post carries at least one media item or one link attachment.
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
//   node generate-posts.js [count] [usersJsonPath] [forumsJsonPath] [membershipsJsonPath] > output.json
//   node generate-posts.js 40 users.json forums.json forum_memberships.json > posts.json
//
// Run it AFTER generate-users, generate-forums and generate-forum-memberships.
//
// Authorship rules (same ones the backend enforces when a post is created):
// - a post inside a forum is authored by an ACTIVE member of that forum;
// - ~30% of the posts are "opinion" posts (no media, no pages): followers-scope
//   on the author's own timeline, or forum-scope inside a forum.
//
// Media (optional env vars, see media-registry.js):
//   MEDIA_JSON=media.json            -> media docs for the `media` collection
//   MEDIA_FILES_DIR=../backend/.dev-media -> also write real placeholder PNGs

import { fakerEN as F } from '@faker-js/faker';
import { createMediaRegistry, mediaAttachment } from './media-registry.js';
import { readCollection } from './json-io.js';

// Every image/video is a document of the backend `media` collection (see
// media-registry.js). Posts reference it by mediaId and by the backend URL
// ({PUBLIC_BASE_URL}{LOCAL_MEDIA_ROUTE}/images|videos/seed/{file}). Media is
// recycled from a small FIXED pool (7 images + 3 videos), so many posts point
// at the same few files. The pool docs are merged into MEDIA_JSON (default
// media.json).
const media = createMediaRegistry();

const N = parseInt(process.argv[2] || '25', 10);
const USERS_PATH = process.argv[3] || 'users.json';
const FORUMS_PATH = process.argv[4] || 'forums.json';
const MEMBERSHIPS_PATH = process.argv[5] || 'forum_memberships.json';
const OPINION_RATIO = 0.3;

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

const ACTIVE_USERS = readCollection(USERS_PATH).filter((u) => u._id && u.isActive !== false);
const USER_IDS = ACTIVE_USERS.map((u) => u._id);
const ACTIVE_USER_IDS = new Set(USER_IDS);
const FORUM_IDS = readCollection(FORUMS_PATH).map((f) => f._id).filter(Boolean);

// forumId -> ids of its active members (active users only).
const MEMBERS_BY_FORUM = new Map();
for (const m of readCollection(MEMBERSHIPS_PATH)) {
  if (m.status !== 'active' || !ACTIVE_USER_IDS.has(m.userId)) continue;
  if (!MEMBERS_BY_FORUM.has(m.forumId)) MEMBERS_BY_FORUM.set(m.forumId, []);
  MEMBERS_BY_FORUM.get(m.forumId).push(m.userId);
}
const FORUM_IDS_WITH_MEMBERS = FORUM_IDS.filter((id) => (MEMBERS_BY_FORUM.get(id) ?? []).length > 0);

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

const OPINION_TEXTS = [
  'The new bus lane is overdue, but the rollout plan ignores the neighborhoods that depend on line 6 the most.',
  'Unpopular take: free flu shots are the best public-health spend this year and every city should copy the weekend clinics.',
  'Housing policy keeps focusing on supply while enforcement of existing tenant rights stays underfunded.',
  'Local reporting works best when the community can challenge it. Corrections should be as visible as the original story.',
  'The storm response was good, the communication was not. Alerts reached half the affected streets too late.',
  'I would rather read three verified paragraphs than a viral thread with no sources attached.',
  'Congestion charges only work if transit improves first. Doing it in the other order punishes commuters.',
  'The festival lineup is great, but the free archive of past sessions is the real contribution to the neighborhood.',
  'Open data dashboards are only useful when someone maintains them. Abandoned dashboards erode trust faster than no dashboard.',
  'Moderation transparency reports should list what was removed and why, not only how many items were removed.',
  'A four-day week sounds radical until you look at what meetings actually cost every team.',
  'Public libraries remain the most underrated civic infrastructure we have.',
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
  ['https://energy-agency.example/reports/world-energy-outlook', 'World Energy Outlook', 'energy-agency.example', 'Solar panels under a sunset sky.'],
  ['https://health-org.example/publications/seasonal-flu-guidance', 'Seasonal Flu Guidance', 'health-org.example', 'Clinic waiting room with informational posters.'],
  ['https://census-bureau.example/housing-report', 'National Housing Report', 'census-bureau.example', 'Aerial view of a residential neighborhood.'],
  ['https://weather-service.example/regional-outlook', 'Regional Weather Outlook', 'weather-service.example', 'Satellite image of a storm system.'],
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
  const used = []; // ids already attached to this post, so it never repeats a file
  for (let i = 0; i < count; i++) {
    const isVideo = F.datatype.boolean(0.15);
    const doc = isVideo ? media.video({ exclude: used }) : media.image({ exclude: used });
    used.push(doc.id);
    const item = mediaAttachment(doc, {
      alt: F.datatype.boolean(0.4) ? F.lorem.sentence(4) : '',
    });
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
      // link preview image is a backend media object (fixed pool), not an external URL
      image: media.image().url,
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

// Picks container + author together so a forum post is always written by an
// active member of that forum.
function pickContainerAndAuthor() {
  // ~30% of posts live inside a forum rather than on the author's own timeline.
  const inForum = FORUM_IDS_WITH_MEMBERS.length > 0 && F.datatype.boolean(0.3);
  if (inForum) {
    const forumId = F.helpers.arrayElement(FORUM_IDS_WITH_MEMBERS);
    return {
      authorId: F.helpers.arrayElement(MEMBERS_BY_FORUM.get(forumId)),
      container: { type: 'forum', id: forumId },
    };
  }
  const authorId = F.helpers.arrayElement(USER_IDS);
  return { authorId, container: { type: 'user', id: authorId } };
}

function makeOpinion() {
  const baseDate = randomTimestampBase();
  const { authorId, container } = pickContainerAndAuthor();
  const tier = F.helpers.arrayElement(['small', 'medium', 'large']);

  return {
    _id: randomHexId(24),
    publicId: randomPublicId(),
    type: 'opinion',
    authorId,
    container,
    text: F.helpers.arrayElement(OPINION_TEXTS),
    attachments: { links: [], media: [] },
    stats: statsForTier(tier),
    visibility: { scope: container.type === 'forum' ? 'forum' : 'followers' },
    status: 'published',
    publishedAt: baseDate.toISOString(),
    updatedAt: baseDate.toISOString(),
    newsData: null,
    opinionData: { tone: 'Opinion' },
  };
}

function makePost() {
  if (F.datatype.boolean(OPINION_RATIO)) return makeOpinion();

  const baseDate = randomTimestampBase();
  const { authorId, container } = pickContainerAndAuthor();

  const [tone, text] = F.helpers.arrayElement(POST_TEMPLATES);

  const mediaCount = F.number.int({ min: 0, max: 3 });
  // A news post must have at least one media item or one link: with no media a
  // link is mandatory; with media a link only shows up occasionally (so the
  // dataset also covers the "media + link" combination).
  const hasLinks = mediaCount === 0 || F.datatype.boolean(0.08);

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

// Invariant: every news post has at least one media item or one link.
for (const p of posts) {
  if (p.type === 'news' && p.attachments.media.length === 0 && p.attachments.links.length === 0) {
    throw new Error(`Post ${p._id} has neither media nor links`);
  }
}

const mediaInfo = media.flush();

process.stdout.write(JSON.stringify(posts, null, 2));
process.stderr.write(`\n${posts.length} posts generated. ${mediaInfo.added} media docs added -> ${mediaInfo.file} (${mediaInfo.total} total)\n`);
