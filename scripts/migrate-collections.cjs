/**
 * Migrates the three content collections to the unified timestamp contract:
 *   publishedAt | null,  updatedAt
 * and drops the legacy `createdAt` / `publishedAt` attributes.
 *
 * - posts.json: drop createdAt (publishedAt / updatedAt kept).
 * - post_comments.json: drop createdAt, add publishedAt (= old createdAt).
 * - notifications.json: add publishedAt (from referenced post when available,
 *   else a recent generated timestamp) and updatedAt.
 *
 * Usage:  node scripts/migrate-collections.js
 * The script is idempotent and safe to re-run.
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const POSTS_PATH = path.join(ROOT, "collections", "posts.json");
const COMMENTS_PATH = path.join(ROOT, "collections", "post_comments.json");
const NOTIFICATIONS_PATH = path.join(ROOT, "collections", "notifications.json");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n");
}

function stripLegacy(record) {
  const { createdAt: _createdAt, ...rest } = record;
  return rest;
}

// --- posts.json ---
const posts = readJson(POSTS_PATH);
let postsChanged = 0;
const postsMigrated = posts.map((post) => {
  const hasLegacy = post.createdAt !== undefined;
  if (hasLegacy) postsChanged++;
  return stripLegacy(post);
});
writeJson(POSTS_PATH, postsMigrated);
console.log(`posts.json: ${posts.length} records, ${postsChanged} cleaned`);

// --- post_comments.json ---
const comments = readJson(COMMENTS_PATH);
let commentsChanged = 0;
const commentsMigrated = comments.map((comment) => {
  const { createdAt, publishedAt: _newsedAt, updatedAt, ...rest } = comment;
  const publishedAt = comment.publishedAt ?? createdAt ?? updatedAt ?? null;
  if (createdAt !== undefined || comment.publishedAt === undefined) {
    commentsChanged++;
  }
  return { ...rest, publishedAt, updatedAt: updatedAt ?? null };
});
writeJson(COMMENTS_PATH, commentsMigrated);
console.log(`post_comments.json: ${comments.length} records, ${commentsChanged} cleaned`);

// --- notifications.json ---
const notifications = readJson(NOTIFICATIONS_PATH);
const postPublishedAtById = new Map(
  postsMigrated.map((post) => [post._id, post.publishedAt ?? null])
);
let notificationsChanged = 0;
const notificationsMigrated = notifications.map((notification) => {
  const { createdAt: _createdAt, publishedAt: _newsedAt, updatedAt, ...rest } = notification;
  const referencedPostId =
    notification.source && notification.source.kind === "feed"
      ? notification.source.feedId
      : notification.source && notification.source.postId
        ? notification.source.postId
        : null;
  const publishedAt =
    notification.publishedAt ??
    (referencedPostId ? postPublishedAtById.get(referencedPostId) : null) ??
    null;
  const changed =
    notification.publishedAt === undefined ||
    notification.createdAt !== undefined ||
    updatedAt === undefined;
  if (changed) notificationsChanged++;
  return { ...rest, publishedAt, updatedAt: updatedAt ?? null };
});
writeJson(NOTIFICATIONS_PATH, notificationsMigrated);
console.log(`notifications.json: ${notifications.length} records, ${notificationsChanged} cleaned`);

// --- validation ---
function assertNoLegacy(filePath, records) {
  const bad = records.filter((r) => r.createdAt !== undefined);
  if (bad.length) {
    throw new Error(`${filePath}: ${bad.length} records still carry createdAt`);
  }
}
assertNoLegacy(POSTS_PATH, postsMigrated);
assertNoLegacy(COMMENTS_PATH, commentsMigrated);
assertNoLegacy(NOTIFICATIONS_PATH, notificationsMigrated);
console.log("validation: no createdAt remain in any collection");