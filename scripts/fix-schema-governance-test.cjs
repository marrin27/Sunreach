/**
 * Fixes the schema-governance contract test, which was deliberately skipped by
 * the bulk rename because it keeps `newsedAt` inside the FORBIDDEN_LEGACY_FIELDS
 * Set of string literals (it must stay forbidden) while the rest of the file
 * moves to `publishedAt`.
 *
 * Replacements:
 *   expectStringField(..., "newsedAt", ...)  -> expectStringField(..., "publishedAt", ...)
 *   expect(typeof comment.newsedAt).toBe("undefined") -> expect(typeof comment.publishedAt).toBe("undefined")
 *   expect(typeof comment.createdAt).toBe("undefined") -> expect(typeof comment.createdAt).toBe("undefined")  (unchanged)
 *
 * Usage:  node scripts/fix-schema-governance-test.cjs
 */
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "src", "dataSource", "__tests__", "schemaGovernance.contract.test.js");
const original = fs.readFileSync(file, "utf8");

let next = original
  .replace(/expectStringField\(comment, "newsedAt"/g, 'expectStringField(comment, "publishedAt"')
  .replace(/expectStringField\(news, "newsedAt"/g, 'expectStringField(news, "publishedAt"')
  .replace(/expect\(typeof comment\.newsedAt\)\.toBe\("undefined"\)/g, 'expect(typeof comment.publishedAt).toBe("undefined")');

if (next !== original) {
  fs.writeFileSync(file, next, "utf8");
  console.log("fixed: schemaGovernance.contract.test.js");
} else {
  console.log("no change");
}