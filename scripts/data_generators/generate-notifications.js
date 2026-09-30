// generate-notifications.js
// Generates plausible notification records for Sunreach,
// matching the schema observed in the sample (source, type, eventText,
// recipientId, actorId).
//
// Design notes — each notification type is built from real relationships
// instead of pure randomness:
// - "replies": for every threaded reply comment in comments.json, the
//   recipient is the *actual author* of the parent comment it replied to
//   (both pulled straight from comments.json), so replying-to-yourself
//   never happens and the thread math is always correct.
// - "subscriptions" / "mentions": reference a random published post and a
//   random recipient; actorId stays null, matching the sample (these two
//   types never carry an actor in the source data).
// - "forums": only fires for posts whose container.type is "forum" (from
//   posts.json); actorId is a real member of that forum (from
//   forum_memberships.json when available) other than the recipient.
//
// Usage:
//   node generate-notifications.js [count] [postsJsonPath] [usersJsonPath] [commentsJsonPath] [membershipsJsonPath] > notifications.json

const fs = require('fs');
const path = require('path');
const { fakerEN: F } = require('@faker-js/faker');

const N = parseInt(process.argv[2] || '30', 10);
const POSTS_PATH = process.argv[3] || 'posts.json';
const USERS_PATH = process.argv[4] || 'users.json';
const COMMENTS_PATH = process.argv[5] || 'comments.json';
const MEMBERSHIPS_PATH = process.argv[6] || 'forum_memberships.json';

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

const posts = loadJson(POSTS_PATH) || [];
const users = loadJson(USERS_PATH) || [];
const comments = loadJson(COMMENTS_PATH) || [];
const memberships = loadJson(MEMBERSHIPS_PATH) || [];

const PUBLISHED_POST_IDS = posts.filter((f) => !f.status || f.status === 'published').map((f) => f._id);
const USER_IDS = users.map((u) => u._id).filter(Boolean);
const FORUM_POSTS = posts.filter((f) => f.container && f.container.type === 'forum' && (!f.status || f.status === 'published'));

const commentsById = Object.fromEntries(comments.map((c) => [c._id, c]));
const REPLY_COMMENTS = comments.filter((c) => c.parentComment && commentsById[c.parentComment]);

const membershipsByForum = {};
for (const m of memberships) {
  if (!membershipsByForum[m.forumId]) membershipsByForum[m.forumId] = [];
  membershipsByForum[m.forumId].push(m.userId);
}

const EVENT_TEXT = {
  subscriptions: ['New post', 'New post in your list'],
  replies: ['Replied to your comment'],
  mentions: ['Mentioned you in a post'],
  forums: ['New update in your forum', 'New notice in your forum', 'New thread in your forum'],
};

const postsById = Object.fromEntries(posts.map((p) => [p._id, p]));
const postPublishedAt = (id) => (id && postsById[id] ? postsById[id].publishedAt ?? null : null);

function makeReplyNotification() {
  const reply = F.helpers.arrayElement(REPLY_COMMENTS);
  const parent = commentsById[reply.parentComment];
  if (!parent || parent.authorId === reply.authorId) return null; // skip self-replies
  const publishedAt = postPublishedAt(reply.postId) ?? null;
  return {
    _id: randomHexId(24),
    source: {
      kind: 'reply',
      postId: reply.postId,
      commentId: parent._id,
      replyId: reply._id,
    },
    type: 'replies',
    eventText: F.helpers.arrayElement(EVENT_TEXT.replies),
    recipientId: parent.authorId,
    actorId: null,
    publishedAt,
    updatedAt: publishedAt,
  };
}

function makePostNotification(type) {
  const postId = F.helpers.arrayElement(PUBLISHED_POST_IDS);
  const publishedAt = postPublishedAt(postId) ?? null;
  return {
    _id: randomHexId(24),
    source: { kind: 'post', postId },
    type,
    eventText: F.helpers.arrayElement(EVENT_TEXT[type]),
    recipientId: F.helpers.arrayElement(USER_IDS),
    actorId: null,
    publishedAt,
    updatedAt: publishedAt,
  };
}

function makeForumNotification() {
  if (!FORUM_POSTS.length) return null;
  const post = F.helpers.arrayElement(FORUM_POSTS);
  const forumId = post.container.id;
  const forumMembers = membershipsByForum[forumId];
  const recipientId = forumMembers && forumMembers.length
    ? F.helpers.arrayElement(forumMembers)
    : F.helpers.arrayElement(USER_IDS);
  let actorId = forumMembers && forumMembers.length > 1
    ? F.helpers.arrayElement(forumMembers.filter((id) => id !== recipientId))
    : F.helpers.arrayElement(USER_IDS.filter((id) => id !== recipientId));
  if (!actorId) actorId = F.helpers.arrayElement(USER_IDS);
  const publishedAt = postPublishedAt(post._id) ?? null;

  return {
    _id: randomHexId(24),
    source: { kind: 'post', postId: post._id },
    type: 'forums',
    eventText: F.helpers.arrayElement(EVENT_TEXT.forums),
    recipientId,
    actorId,
    publishedAt,
    updatedAt: publishedAt,
  };
}

const TYPE_WEIGHTS = ['subscriptions', 'subscriptions', 'subscriptions', 'replies', 'replies', 'mentions', 'forums'];

const results = [];
let attempts = 0;
const MAX_ATTEMPTS = N * 20;

while (results.length < N && attempts < MAX_ATTEMPTS) {
  attempts++;
  const type = F.helpers.arrayElement(TYPE_WEIGHTS);
  let record = null;
  if (type === 'replies') record = makeReplyNotification();
  else if (type === 'forums') record = makeForumNotification();
  else record = makePostNotification(type);

  if (record) results.push(record);
}

process.stdout.write(JSON.stringify(results, null, 2));
