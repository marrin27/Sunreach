/**
 * Bulk-renames the legacy contract symbols to the unified `publishedAt`
 * contract across the source tree. Safe, idempotent, and git-reviewable.
 *
 * Replacements:
 *   publishedAt            -> publishedAt
 *   resolvePublishedAt     -> resolvePublishedAt
 *   toPublishedTimestamp     -> toPublishedTimestamp
 *   withPublishedAt        -> withPublishedAt
 *
 * Usage:  node scripts/bulk-rename-contract.cjs
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

const REPLACEMENTS = [
  ["publishedAt", "publishedAt"],
  ["resolvePublishedAt", "resolvePublishedAt"],
  ["toPublishedTimestamp", "toPublishedTimestamp"],
  ["withPublishedAt", "withPublishedAt"],
];

// Files that contain BOTH `publishedAt` and `publishedAt` and must be handled
// manually before/after the bulk pass (e.g. the schema-governance forbidden set
// is a Set of string literals where `publishedAt` must remain a forbidden key).
const SKIP_FILES = new Set([
  "src/dataSource/__tests__/schemaGovernance.contract.test.js",
  "scripts/bulk-rename-contract.cjs",
  "scripts/fix-dual-attribute-files.cjs",
  "scripts/migrate-collections.cjs",
]);

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (["node_modules", ".git", "dist", ".kilo", "coverage", ".backups"].includes(entry.name)) {
        continue;
      }
      walk(full, out);
    } else if (/\.(js|jsx|cjs|mjs|ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
}

function main() {
  const files = [];
  walk(path.join(ROOT, "src"), files);
  walk(path.join(ROOT, "scripts"), files);

  let changedFiles = 0;
  let totalReplacements = 0;
  for (const file of files) {
    if (SKIP_FILES.has(path.relative(ROOT, file))) {
      continue;
    }
    let original = fs.readFileSync(file, "utf8");
    let next = original;
    for (const [from, to] of REPLACEMENTS) {
      // Only whole-word replacements to avoid partial hits like "newsedAtX".
      const re = new RegExp("\\b" + from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g");
      const count = (next.match(re) || []).length;
      if (count) {
        next = next.replace(re, to);
        totalReplacements += count;
      }
    }
    if (next !== original) {
      fs.writeFileSync(file, next, "utf8");
      changedFiles++;
    }
  }

  console.log(`bulk-rename: ${changedFiles} files changed, ${totalReplacements} replacements`);
}

main();