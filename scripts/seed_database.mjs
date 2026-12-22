#!/usr/bin/env node
/**
 * Seeds a local MongoDB from the JSON files in collections/.
 *
 * JavaScript counterpart of SunreachBackend's scripts/seed_database.py: same
 * collections, same order, documents inserted as they are (dates and ids stored
 * as strings in the JSON stay strings).
 *
 * It does NOT create indexes or backfill list preview/newsCount: that logic
 * lives in the backend.
 *
 * Usage:
 *   node scripts/seed_database.mjs --db <name> [--collections-dir PATH] [--dry-run] [--force]
 *
 * Environment: MONGO_URI (default mongodb://localhost:27017), MONGO_DB_NAME.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const SEED_ORDER = [
  "forums",
  "users",
  "follows",
  "forum_memberships",
  "posts",
  "media",
  "post_interactions",
  "post_comments",
  "trends",
  "notifications",
  "user_lists",
  "saved_lists",
  "list_posts",
];

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

/** True only when every host in the URI is local. SRV URIs never are. */
function isLocalUri(uri) {
  const match = /^mongodb:\/\/([^/?#]+)/i.exec(uri);
  if (!match) return false;

  const hosts = match[1].slice(match[1].lastIndexOf("@") + 1).split(",").filter(Boolean);
  return (
    hosts.length > 0 &&
    hosts.every((part) => {
      const host = part.startsWith("[")
        ? part.slice(1).split("]")[0]
        : part.split(":").length === 2
          ? part.split(":")[0]
          : part;
      return LOCAL_HOSTS.has(host.trim().toLowerCase());
    })
  );
}

const redact = (uri) => uri.replace(/\/\/[^/]*@/, "//***@");

function decode(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return bytes.toString("latin1");
  }
}

function loadDocuments(path) {
  const raw = JSON.parse(decode(readFileSync(path)));
  const documents = Array.isArray(raw) ? raw : Object.values(raw ?? {}).find(Array.isArray);
  if (!documents) throw new Error(`No array found in ${path}`);
  return documents;
}

async function main() {
  const { values: args } = parseArgs({
    options: {
      "collections-dir": { type: "string", default: "collections" },
      db: { type: "string", default: process.env.MONGO_DB_NAME },
      "dry-run": { type: "boolean", default: false },
      force: { type: "boolean", default: false },
    },
  });
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017";
  const dir = args["collections-dir"];

  // Load everything first, so a broken file aborts before anything is deleted.
  const seeds = [];
  for (const name of SEED_ORDER) {
    const path = join(dir, `${name}.json`);
    if (existsSync(path)) seeds.push({ name, documents: loadDocuments(path) });
    else console.log(`[seed] skip ${name}: no JSON file`);
  }
  if (seeds.length === 0) throw new Error(`No supported JSON files found in ${dir}`);

  if (args["dry-run"]) {
    for (const { name, documents } of seeds) {
      console.log(`[seed] would seed ${name}: ${documents.length} document(s)`);
    }
    return;
  }

  if (!args.db) throw new Error("Missing database name: use --db or MONGO_DB_NAME.");
  if (!isLocalUri(uri) && !args.force) {
    throw new Error(`Refusing to seed non-local MongoDB ${redact(uri)}. Pass --force to override.`);
  }

  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(args.db);
    console.log(`[seed] target: ${redact(uri)} (database ${args.db})`);

    for (const { name, documents } of seeds) {
      const collection = db.collection(name);
      const { deletedCount } = await collection.deleteMany({});
      const inserted = documents.length
        ? (await collection.insertMany(documents, { ordered: false })).insertedCount
        : 0;
      console.log(`[seed] ${name}: deleted ${deletedCount}, inserted ${inserted}`);
    }
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(`[seed] ${error.message}`);
  process.exitCode = 1;
});
