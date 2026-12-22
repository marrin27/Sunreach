// generate-opinions.js
// Generates opinion posts for Sunreach. generate-posts.js only produces news,
// so without this script the seed has no opinions at all and the opinion tabs
// (profile, forum detail, Home) stay empty.
//
// Two kinds, matching the backend rules in PostService.create_post:
// - follower opinions: visibility.scope "followers", container = the author's
//   own user container (visible to the author and the people who follow them);
// - forum opinions:    visibility.scope "forum", container = a forum, authored
//   by an ACTIVE member of that forum (visible only to the forum members).
//
// Usage:
//   node generate-opinions.js [count] [usersJson] [forumsJson] [membershipsJson] > opinions.json
//   node generate-opinions.js 14 users.json forums.json forum_memberships.json > opinions.json
// Then merge them with:  node finalize-seed.js <collectionsDir> opinions.json

import fs from 'node:fs';
import path from 'node:path';
import { fakerEN as F } from '@faker-js/faker';

const N = parseInt(process.argv[2] || '14', 10);
const USERS_PATH = process.argv[3] || 'users.json';
const FORUMS_PATH = process.argv[4] || 'forums.json';
const MEMBERSHIPS_PATH = process.argv[5] || 'forum_memberships.json';

const ACTIVE_MEMBERSHIP_STATUSES = new Set(['active', 'accepted', 'member', 'joined']);

function load(file) {
  const raw = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8').replace(/^﻿/, '');
  return JSON.parse(raw);
}

const hex = (len) => Array.from({ length: len }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
const publicId = () =>
  Array.from({ length: 8 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 62)]).join('');

const users = load(USERS_PATH).filter((u) => u.isActive !== false);
const activeUserIds = new Set(users.map((u) => u._id));
const forums = load(FORUMS_PATH);
const membersByForum = new Map();
for (const m of load(MEMBERSHIPS_PATH)) {
  if (!ACTIVE_MEMBERSHIP_STATUSES.has(m.status) || !activeUserIds.has(m.userId)) continue;
  if (!membersByForum.has(m.forumId)) membersByForum.set(m.forumId, []);
  membersByForum.get(m.forumId).push(m.userId);
}
const forumsWithMembers = forums.filter((f) => (membersByForum.get(f._id) ?? []).length > 0);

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

function statsForTier(tier) {
  const base = { small: [2, 0, 1, 0, 40], medium: [24, 2, 9, 3, 420], large: [140, 9, 48, 21, 3100], viral: [900, 60, 310, 120, 21000] }[tier];
  return { likes: base[0], dislikes: base[1], comments: base[2], reposts: base[3], views: base[4] };
}

function makeOpinion(index) {
  const inForum = index % 2 === 1 && forumsWithMembers.length > 0;
  const date = F.date.between({ from: '2024-09-01T00:00:00.000Z', to: '2024-11-01T00:00:00.000Z' }).toISOString();
  let authorId;
  let container;
  let scope;

  if (inForum) {
    const forum = F.helpers.arrayElement(forumsWithMembers);
    authorId = F.helpers.arrayElement(membersByForum.get(forum._id));
    container = { type: 'forum', id: forum._id };
    scope = 'forum';
  } else {
    authorId = F.helpers.arrayElement(users)._id;
    container = { type: 'user', id: authorId };
    scope = 'followers';
  }

  return {
    _id: hex(24),
    publicId: publicId(),
    type: 'opinion',
    authorId,
    container,
    text: F.helpers.arrayElement(OPINION_TEXTS),
    attachments: { links: [], media: [] },
    stats: statsForTier(F.helpers.arrayElement(['small', 'medium', 'large'])),
    visibility: { scope },
    status: 'published',
    publishedAt: date,
    updatedAt: date,
    newsData: null,
    opinionData: { tone: 'Opinion' },
  };
}

const opinions = Array.from({ length: N }, (_, i) => makeOpinion(i));
process.stdout.write(`${JSON.stringify(opinions, null, 2)}\n`);
process.stderr.write(`${opinions.length} opinions generated (${opinions.filter((o) => o.container.type === 'forum').length} forum, ${opinions.filter((o) => o.container.type === 'user').length} followers).\n`);
