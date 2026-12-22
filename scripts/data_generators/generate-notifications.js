// generate-notifications.js
// Generates notification records only from real, mutually consistent
// relationships in the source collections.
//
// Rules:
// - Replies target the author of the parent comment on the same published post.
// - Subscriptions target a visible published post by an author the recipient
//   follows, or a post in a list they own or saved.
// - Mentions require an actual @handle occurrence in visible post text.
// - Forum notifications go to another active member of the post's forum.
// - Only active users and published posts are used.
//
// Usage:
//   node generate-notifications.js [count] [posts] [users] [comments]
//     [memberships] [follows] [userLists] [listPosts] [savedLists]
//     > notifications.json

import { fakerEN as F } from '@faker-js/faker';
import { readJson } from './json-io.js';

const N = parseInt(process.argv[2] || '30', 10);
const POSTS_PATH = process.argv[3] || 'posts.json';
const USERS_PATH = process.argv[4] || 'users.json';
const COMMENTS_PATH = process.argv[5] || 'post_comments.json';
const MEMBERSHIPS_PATH = process.argv[6] || 'forum_memberships.json';
const FOLLOWS_PATH = process.argv[7] || 'follows.json';
const USER_LISTS_PATH = process.argv[8] || 'user_lists.json';
const LIST_POSTS_PATH = process.argv[9] || 'list_posts.json';
const SAVED_LISTS_PATH = process.argv[10] || 'saved_lists.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function loadCollection(filePath) {
  const data = readJson(filePath);
  if (!Array.isArray(data)) {
    throw new TypeError(`"${filePath}" must contain a JSON array.`);
  }
  return data;
}

const posts = loadCollection(POSTS_PATH);
const users = loadCollection(USERS_PATH);
const comments = loadCollection(COMMENTS_PATH);
const memberships = loadCollection(MEMBERSHIPS_PATH);
const follows = loadCollection(FOLLOWS_PATH);
const userLists = loadCollection(USER_LISTS_PATH);
const listPosts = loadCollection(LIST_POSTS_PATH);
const savedLists = loadCollection(SAVED_LISTS_PATH);

const isPublished = (post) => !post.status || post.status === 'published';
const ACTIVE_USERS = new Map(
  users
    .filter((user) => user.isActive !== false && user._id)
    .map((user) => [String(user._id), user]),
);
const isActiveUser = (userId) => ACTIVE_USERS.has(String(userId));
const postsById = new Map(posts.filter((post) => post._id).map((post) => [String(post._id), post]));
const commentsById = new Map(comments.filter((comment) => comment._id).map((comment) => [String(comment._id), comment]));

// forumId -> active member ids; followerId -> followed user ids
const membersByForum = new Map();
for (const membership of memberships) {
  if (membership.status !== 'active') continue;
  const forumId = String(membership.forumId);
  if (!membersByForum.has(forumId)) membersByForum.set(forumId, new Set());
  membersByForum.get(forumId).add(String(membership.userId));
}

const followingOf = new Map();
for (const follow of follows) {
  const followerId = String(follow.followerId);
  if (!followingOf.has(followerId)) followingOf.set(followerId, new Set());
  followingOf.get(followerId).add(String(follow.followedId));
}

function canSee(userId, post) {
  if (!post || !isActiveUser(userId) || !isPublished(post) || !isActiveUser(post.authorId)) {
    return false;
  }

  const container = post.container || {};
  if (container.type === 'forum') {
    return Boolean(membersByForum.get(String(container.id))?.has(String(userId)));
  }

  const scope = post.visibility?.scope;
  if (scope === 'global') return true;
  if (scope === 'followers') {
    return Boolean(followingOf.get(String(userId))?.has(String(post.authorId)));
  }
  return false;
}

const EVENT_TEXT = {
  follow: 'New post',
  list: 'New post in your list',
  reply: 'Replied to your comment',
  mention: 'Mentioned you in a post',
  forums: ['New update in your forum', 'New notice in your forum', 'New thread in your forum'],
};

const base = (type, source, eventText, recipientId, actorId, occurredAt) => ({
  _id: randomHexId(24),
  source,
  type,
  eventText,
  recipientId,
  actorId,
  occurredAt,
});

const pools = { subscriptions: [], replies: [], mentions: [], forums: [] };

// Replies target the mentioned participant when a reply starts with a valid
// thread mention; otherwise they target the root comment's author.
const userIdByHandle = new Map(
  users
    .filter((user) => user.handle && user._id)
    .map((user) => [String(user.handle).replace(/^@/, '').toLowerCase(), String(user._id)]),
);
const threadAuthors = new Map();
for (const comment of comments) {
  const root = getThreadRoot(comment);
  if (!root) continue;
  const rootId = String(root._id);
  if (!threadAuthors.has(rootId)) threadAuthors.set(rootId, new Set());
  threadAuthors.get(rootId).add(String(comment.authorId));
}

function getThreadRoot(comment) {
  let current = comment;
  const visited = new Set();
  while (current?.parentComment) {
    const currentId = String(current._id);
    if (visited.has(currentId)) return null;
    visited.add(currentId);
    const parent = commentsById.get(String(current.parentComment));
    if (!parent || String(parent.postId) !== String(comment.postId)) return null;
    current = parent;
  }
  return current ?? null;
}

function getReplyRecipient(reply, root) {
  const leadingMention = String(reply.text || '').match(/^\s*@([A-Za-z0-9_]+)/);
  const mentionedUserId = leadingMention
    ? userIdByHandle.get(leadingMention[1].toLowerCase())
    : null;
  return mentionedUserId && threadAuthors.get(String(root._id))?.has(mentionedUserId)
    ? mentionedUserId
    : String(root.authorId);
}

for (const reply of comments) {
  if (!reply.parentComment) continue;
  const root = getThreadRoot(reply);
  const post = postsById.get(String(reply.postId));
  if (!root || !post || !isPublished(post)) continue;
  const recipientId = getReplyRecipient(reply, root);
  if (!isActiveUser(recipientId) || !isActiveUser(reply.authorId)) continue;
  if (String(recipientId) === String(reply.authorId)) continue;
  if (!canSee(recipientId, post) || !canSee(reply.authorId, post)) continue;

  pools.replies.push(() => base(
    'replies',
    { kind: 'reply', postId: post._id, commentId: root._id, replyId: reply._id },
    EVENT_TEXT.reply,
    recipientId,
    reply.authorId,
    reply.createdAt ?? post.publishedAt ?? null,
  ));
}

for (const [followerId, followed] of followingOf) {
  if (!isActiveUser(followerId)) continue;
  for (const post of posts) {
    const container = post.container || {};
    if (!followed.has(String(post.authorId)) || String(post.authorId) === followerId) continue;
    if (container.type === 'forum' || !canSee(followerId, post)) continue;

    pools.subscriptions.push(() => base(
      'subscriptions',
      { kind: 'post', postId: post._id },
      EVENT_TEXT.follow,
      followerId,
      post.authorId,
      post.publishedAt ?? null,
    ));
  }
}

const listsByUser = new Map();
const addListFor = (userId, listId) => {
  const normalizedUserId = String(userId);
  if (!listsByUser.has(normalizedUserId)) listsByUser.set(normalizedUserId, new Set());
  listsByUser.get(normalizedUserId).add(String(listId));
};
const listsById = new Map(userLists.filter((list) => list._id).map((list) => [String(list._id), list]));

for (const list of userLists) {
  if (list.createdByUserId && list._id) addListFor(list.createdByUserId, list._id);
}
for (const savedList of savedLists) {
  const list = listsById.get(String(savedList.listId));
  if (list?.visibility === 'public') addListFor(savedList.userId, savedList.listId);
}

const postIdsByList = new Map();
for (const listPost of listPosts) {
  const listId = String(listPost.listId);
  if (!postIdsByList.has(listId)) postIdsByList.set(listId, new Set());
  postIdsByList.get(listId).add(String(listPost.postId));
}

for (const [userId, listIds] of listsByUser) {
  if (!isActiveUser(userId)) continue;
  const seenPostIds = new Set();
  for (const listId of listIds) {
    for (const postId of postIdsByList.get(listId) || []) {
      const post = postsById.get(postId);
      if (!post || seenPostIds.has(postId) || String(post.authorId) === userId || !canSee(userId, post)) continue;
      seenPostIds.add(postId);

      pools.subscriptions.push(() => base(
        'subscriptions',
        { kind: 'post', postId: post._id },
        EVENT_TEXT.list,
        userId,
        post.authorId,
        post.publishedAt ?? null,
      ));
    }
  }
}

const userByHandle = new Map();
for (const user of ACTIVE_USERS.values()) {
  if (user.handle) userByHandle.set(String(user.handle).replace(/^@/, '').toLowerCase(), user._id);
}
const handlesIn = (text) =>
  [...String(text || '').matchAll(/@([A-Za-z0-9_]+)/g)]
    .map((match) => userByHandle.get(match[1].toLowerCase()))
    .filter(Boolean);

for (const post of posts) {
  if (!isPublished(post) || !isActiveUser(post.authorId)) continue;
  for (const recipientId of new Set(handlesIn(post.text))) {
    if (String(recipientId) === String(post.authorId) || !canSee(recipientId, post)) continue;
    pools.mentions.push(() => base(
      'mentions',
      { kind: 'post', postId: post._id },
      EVENT_TEXT.mention,
      recipientId,
      post.authorId,
      post.publishedAt ?? null,
    ));
  }
}

for (const post of posts) {
  const container = post.container || {};
  if (container.type !== 'forum' || !isPublished(post) || !isActiveUser(post.authorId)) continue;
  const members = membersByForum.get(String(container.id));
  if (!members?.has(String(post.authorId))) continue;

  for (const recipientId of members) {
    if (recipientId === String(post.authorId) || !isActiveUser(recipientId)) continue;
    pools.forums.push(() => base(
      'forums',
      { kind: 'post', postId: post._id },
      F.helpers.arrayElement(EVENT_TEXT.forums),
      recipientId,
      post.authorId,
      post.publishedAt ?? null,
    ));
  }
}

const TYPE_WEIGHTS = ['subscriptions', 'subscriptions', 'subscriptions', 'replies', 'replies', 'mentions', 'forums'];
const results = [];

while (results.length < N) {
  const available = TYPE_WEIGHTS.filter((type) => pools[type].length > 0);
  if (!available.length) break;

  const type = F.helpers.arrayElement(available);
  const index = Math.floor(Math.random() * pools[type].length);
  const [build] = pools[type].splice(index, 1);
  results.push(build());
}

if (results.length < N) {
  console.error(`Only ${results.length} of ${N} notifications could be built from the existing relationships.`);
}
const counts = results.reduce((acc, notification) => {
  acc[notification.type] = (acc[notification.type] || 0) + 1;
  return acc;
}, {});
console.error(`Notification types: ${JSON.stringify(counts)}`);

process.stdout.write(JSON.stringify(results, null, 2));
