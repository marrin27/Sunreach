/**
 * Migrates notifications.json to the notification-specific timestamp contract:
 *   occurredAt | null   (when the notification event fired)
 * and drops `updatedAt`, which has no meaning for an event-driven record.
 *
 * This is intentionally NOT the same attribute name used by posts/comments
 * (`publishedAt`). Notifications are event messages that may one day come from
 * a message queue rather than a row in a content table, so their timestamp is
 * named for the *event* (`occurredAt`), not for the *publication* of content.
 *
 * Usage:  node scripts/migrate-notifications.cjs
 * The script is idempotent and safe to re-run.
 */
const fs = require("fs");
const path = require("path");

const ROOT = process.cwd();
const NOTIFICATIONS_PATH = path.join(ROOT, "collections", "notifications.json");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n");
}

function migrateNotification(record) {
  const { updatedAt: _updatedAt, publishedAt, ...rest } = record;
  return {
    ...rest,
    occurredAt: publishedAt ?? null,
  };
}

const notifications = readJson(NOTIFICATIONS_PATH);
const migrated = notifications.map(migrateNotification);
writeJson(NOTIFICATIONS_PATH, migrated);

// --- validation ---
const bad = migrated.filter((r) => r.updatedAt !== undefined || r.publishedAt !== undefined);
if (bad.length) {
  throw new Error(`notifications.json: ${bad.length} records still carry updatedAt/publishedAt`);
}
console.log(`notifications.json: ${notifications.length} records migrated to occurredAt | null`);