// generate-forum-memberships.js
// Generates plausible forum-membership records for app_noticias / Sunreach,
// matching the schema observed in the sample JSON (role, memberSince,
// status, forumId, userId).
//
// Design notes:
// - Role values translated to English enum-style strings: "admin",
//   "moderator", "member" (the sample used Spanish literals for these).
// - Each forum's admin is set to that forum's own `createdByUserId` from
//   foros_generados.json — mirrors exactly what the sample data does (the
//   forum creator shows up as its admin membership) and keeps the two
//   collections referentially consistent.
// - Each forum gets 1 admin, 1-2 moderators, and several members, with no
//   user appearing twice in the same forum (unique per forumId+userId,
//   matching a real membership constraint).
// - `status` is mostly "active", but a minority of memberships are
//   "pending", "banned" or "left" — covering moderation edge cases. Admins
//   are always "active" (a forum shouldn't have a banned admin).
// - `memberSince` mostly clusters around one seed moment per forum (as in
//   the sample), with occasional later joiners spread across a wider range
//   to simulate organic growth.
//
// Usage:
//   node generate-forum-memberships.js [maxPerForum] [forumsJsonPath] [usersJsonPath] > output.json
//   node generate-forum-memberships.js 8 foros_generados.json usuarios_generados.json > memberships.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const MAX_PER_FORUM = parseInt(process.argv[2] || '8', 10);
const FORUMS_PATH = process.argv[3] || 'forums.json';
const USERS_PATH = process.argv[4] || 'users.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadJson(filePath) {
  try {
    const resolved = path.resolve(process.cwd(), filePath);
    return JSON.parse(fs.readFileSync(resolved, 'utf8'));
  } catch (e) {
    return null;
  }
}

const forums = loadJson(FORUMS_PATH) || [];
const users = loadJson(USERS_PATH) || [];
const USER_IDS = users.map((u) => u._id).filter(Boolean);

if (!forums.length || USER_IDS.length < 4) {
  console.error('Need at least one forum and a handful of users to generate memberships.');
  process.exit(1);
}

function randomStatus(isLeadership) {
  if (isLeadership) return 'active'; // admins/moderators stay active in this dataset
  return F.helpers.arrayElement(['active', 'active', 'active', 'active', 'active', 'pending', 'banned', 'left']);
}

function seedDateForForum() {
  // Most memberships in a forum cluster around one join wave, a few
  // minutes apart — mirrors the tight timestamps in the sample.
  return F.date.between({ from: '2025-11-01T00:00:00.000Z', to: '2026-06-01T00:00:00.000Z' });
}

const results = [];

for (const forum of forums) {
  const forumId = forum._id;
  const seedDate = seedDateForForum();
  let cursorMs = seedDate.getTime();

  const usedUsers = new Set();
  const pickUser = () => {
    let candidate;
    let tries = 0;
    do {
      candidate = F.helpers.arrayElement(USER_IDS);
      tries++;
    } while (usedUsers.has(candidate) && tries < 30);
    usedUsers.add(candidate);
    return candidate;
  };

  // Admin = the forum's own creator, matching the sample's pattern.
  const adminId = forum.createdByUserId && USER_IDS.includes(forum.createdByUserId)
    ? forum.createdByUserId
    : pickUser();
  usedUsers.add(adminId);
  cursorMs += F.number.int({ min: 2, max: 10 });
  results.push({
    _id: randomHexId(24),
    role: 'admin',
    memberSince: new Date(cursorMs).toISOString(),
    status: 'active',
    forumId,
    userId: adminId,
  });

  // 1-2 moderators.
  const modCount = F.number.int({ min: 1, max: 2 });
  for (let i = 0; i < modCount; i++) {
    if (usedUsers.size >= USER_IDS.length) break;
    cursorMs += F.number.int({ min: 2, max: 10 });
    results.push({
      _id: randomHexId(24),
      role: 'moderator',
      memberSince: new Date(cursorMs).toISOString(),
      status: 'active',
      forumId,
      userId: pickUser(),
    });
  }

  // Remaining regular members, up to MAX_PER_FORUM total for this forum.
  const memberSlots = Math.max(0, MAX_PER_FORUM - 1 - modCount);
  const memberCount = F.number.int({ min: 1, max: memberSlots || 1 });
  for (let i = 0; i < memberCount; i++) {
    if (usedUsers.size >= USER_IDS.length) break;
    // Most members join near the seed wave; occasionally someone joins
    // much later, spread out over months, to vary `memberSince` ranges.
    const joinDate = F.datatype.boolean(0.85)
      ? new Date(cursorMs + F.number.int({ min: 5, max: 600 }))
      : F.date.between({ from: seedDate, to: '2026-09-19T00:00:00.000Z' });
    results.push({
      _id: randomHexId(24),
      role: 'member',
      memberSince: joinDate.toISOString(),
      status: randomStatus(false),
      forumId,
      userId: pickUser(),
    });
  }
}

process.stdout.write(JSON.stringify(results, null, 2));
