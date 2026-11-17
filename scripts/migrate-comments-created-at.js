import fs from "node:fs";

// One-off, idempotent: renames `publishedAt` to `createdAt` in
// collections/post_comments.json (the backend PostComment model requires
// `createdAt`). Key order and 2-space formatting are preserved.
const file = new URL("../collections/post_comments.json", import.meta.url);
const comments = JSON.parse(fs.readFileSync(file, "utf8"));

let renamed = 0;
const migrated = comments.map((comment) => {
  if (!("publishedAt" in comment) || "createdAt" in comment) return comment;
  renamed += 1;
  return Object.fromEntries(
    Object.entries(comment).map(([key, value]) => [key === "publishedAt" ? "createdAt" : key, value])
  );
});

if (renamed > 0) fs.writeFileSync(file, `${JSON.stringify(migrated, null, 2)}\n`);
console.log(`post_comments: ${renamed} renamed, ${comments.length - renamed} already migrated`);
