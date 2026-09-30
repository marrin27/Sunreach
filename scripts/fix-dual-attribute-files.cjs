/**
 * Precisely fixes the files that contain BOTH `publishedAt` and `publishedAt`
 * (which would otherwise create duplicate object keys after a bulk rename).
 *
 * For each file, this script:
 *   - removes standalone `publishedAt: <value>,` lines (the legacy key)
 *   - keeps the existing `publishedAt: <value>,` line
 *   - drops `publishedAt` from the schema-governance FORBIDDEN set (already there)
 *
 * Usage:  node scripts/fix-dual-attribute-files.cjs
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

// Files that contain both symbols and need manual cleanup.
const TARGETS = [
  "src/features/posts/repositories/__tests__/postDetailApi.test.js",
  "src/interfaces/Home/feature-data/__tests__/home.api.test.js",
];

function fixFile(relativePath) {
  const file = path.join(ROOT, relativePath);
  const original = fs.readFileSync(file, "utf8");
  // Remove standalone publishedAt lines (with any indentation) that are NOT
  // already adjacent to a publishedAt line we want to keep.
  const lines = original.split(/\r?\n/);
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/\bnewsedAt\s*:\s*["'0-9]/.test(line) && !/\bpublishedAt\s*:/.test(line)) {
      // Drop the legacy key; the surrounding object still has publishedAt.
      continue;
    }
    out.push(line);
  }
  const next = out.join("\n");
  if (next !== original) {
    fs.writeFileSync(file, next, "utf8");
    console.log(`fixed: ${relativePath}`);
  } else {
    console.log(`no change: ${relativePath}`);
  }
}

for (const t of TARGETS) {
  fixFile(t);
}