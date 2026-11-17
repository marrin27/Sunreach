import crypto from "node:crypto";
import fs from "node:fs";

// One-off, idempotent: replaces the stale `voices` slugs of
// collections/trends.json (for example "esteban-cole") with the handles of
// real, active users from collections/users.json. The mapping is derived from
// a hash of each slug, so it is deterministic and every distinct slug gets a
// distinct user. Voices that already match a user handle are left unchanged.
// Line endings and the trailing newline of the file are preserved.
const usersFile = new URL("../collections/users.json", import.meta.url);
const trendsFile = new URL("../collections/trends.json", import.meta.url);

const readText = (file) => fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
const users = JSON.parse(readText(usersFile));
const trendsText = readText(trendsFile);
const trends = JSON.parse(trendsText);

const eligible = users
  .filter((user) => user.isActive !== false && typeof user.handleNormalized === "string" && user.handleNormalized)
  .sort((a, b) => (a.handleNormalized < b.handleNormalized ? -1 : a.handleNormalized > b.handleNormalized ? 1 : 0));
const normalize = (voice) => String(voice).trim().replace(/^@/, "").toLowerCase();
const resolvable = new Set(eligible.map((user) => user.handleNormalized));

const staleVoices = [...new Set(trends.flatMap((trend) => trend.voices ?? []))]
  .filter((voice) => !resolvable.has(normalize(voice)))
  .sort();

if (staleVoices.length > eligible.length) {
  throw new Error("Not enough active users to map every stale voice.");
}

const mapping = new Map();
const taken = new Set();
for (const voice of staleVoices) {
  let index = crypto.createHash("sha256").update(voice).digest().readUInt32BE(0) % eligible.length;
  while (taken.has(eligible[index].handleNormalized)) index = (index + 1) % eligible.length;
  taken.add(eligible[index].handleNormalized);
  mapping.set(voice, eligible[index].handle);
}

let changed = 0;
for (const trend of trends) {
  trend.voices = (trend.voices ?? []).map((voice) => {
    if (!mapping.has(voice)) return voice;
    changed += 1;
    return mapping.get(voice);
  });
}

if (changed > 0) {
  const eol = trendsText.includes("\r\n") ? "\r\n" : "\n";
  const trailingNewline = /\n$/.test(trendsText);
  const output = JSON.stringify(trends, null, 2).replace(/\n/g, eol) + (trailingNewline ? eol : "");
  fs.writeFileSync(trendsFile, output);
}
console.log(`trends: ${mapping.size} stale voices mapped, ${changed} entries rewritten`);