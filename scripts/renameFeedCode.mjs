// renamePostCode.mjs
// Renames remaining `post`-prefixed code identifiers to `post`, preserving
// case form (post->post, Post->Post, POST->POST, posts->posts, etc.).
//
// Pattern: match `post` (case-insensitive) when followed by an uppercase
// letter, a non-identifier char, or end-of-string — but NOT when it is the
// prefix of `feedback` (followed by `back`) or an external tool name like
// `post_mapper` (followed by `_`).
//
// Excludes the unrelated "feedback" feature and build artifacts.
// Idempotent. Run with DRY=1 to preview.

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\Mario Rincón Sanz\\Documents\\PROYECTO\\app_noticias";
const DRY = process.env.DRY === "1";

function toPosix(p) {
  return p.split(path.sep).join("/");
}
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function caseReplace(s) {
  return s.replace(/post/gi, (m) =>
    m
      .split("")
      .map((c, i) => (c === c.toLowerCase() ? "post" : "POST")[i])
      .join("")
  );
}

async function walk(dir, acc) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = toPosix(path.relative(ROOT, full));
    if (rel === "" || rel.startsWith("node_modules/") || rel.startsWith(".git/") || rel.startsWith(".kilo/") || rel.startsWith("coverage/") || rel.startsWith("dist/") || rel.startsWith("build/")) continue;
    if (e.isDirectory()) {
      acc.dirs.push(full);
      await walk(full, acc);
    } else if (e.isFile()) {
      acc.files.push(full);
    }
  }
}

// post followed by uppercase, non-identifier, or EOL; but not "feedback"
const RE = /post(?!back)(?=[A-Z]|[^A-Za-z0-9_]|$)/gi;

async function main() {
  const acc = { dirs: [], files: [] };
  await walk(ROOT, acc);

  const exts = new Set([".js", ".jsx", ".mjs", ".cjs", ".css", ".json"]);
  const codeFiles = acc.files.filter((f) => {
    const rel = toPosix(path.relative(ROOT, f));
    const ext = path.extname(f).toLowerCase();
    if (!exts.has(ext)) return false;
    // Exclude the unrelated "feedback" feature
    if (rel.split("/").some((s) => s.toLowerCase() === "feedback")) return false;
    if (rel.endsWith("useTransientFeedback.js")) return false;
    // Exclude the alias barrel and its compat test — handled manually so
    // backward-compat `post`-prefixed aliases are preserved.
    if (rel === "src/features/posts/repositories/index.js") return false;
    if (rel === "src/features/posts/repositories/__tests__/postCompatibilityAliases.test.js") return false;
    // Self-referential alias contract files — handled manually (flip aliases).
    if (rel === "src/components/posts/behavior/PostBehaviorContract.js") return false;
    if (rel === "src/components/posts/behavior/PostInteractionRouter.js") return false;
    if (rel === "src/components/posts/behavior/context/PostInteractionContext.jsx") return false;
    if (rel === "src/components/posts/behavior/__tests__/postCompatibilityAliases.test.js") return false;
    if (rel === "src/components/posts/shared/__tests__/postCompatibilityAliases.test.js") return false;
    // Exclude test-result artifacts and data generators — handled manually.
    if (rel.startsWith("scripts/generate-")) return false;
    if (rel === "jest-phase6.json" || rel === "jest-results.json") return false;
    return true;
  });

  let total = 0;
  for (const f of codeFiles) {
    const rel = toPosix(path.relative(ROOT, f));
    const content = await fs.readFile(f, "utf8");
    let original = content;
    let m;
    RE.lastIndex = 0;
    const replacements = [];
    while ((m = RE.exec(content)) !== null) {
      const replaced = caseReplace(m[0]);
      if (replaced !== m[0]) {
        replacements.push({ start: m.index, end: m.index + m[0].length, from: m[0], to: replaced });
      }
    }
    if (replacements.length === 0) continue;
    // Apply replacements from end to start to preserve indices
    let result = content;
    for (let i = replacements.length - 1; i >= 0; i--) {
      const { start, end, to } = replacements[i];
      result = result.slice(0, start) + to + result.slice(end);
    }
    if (result !== original) {
      if (!DRY) await fs.writeFile(f, result, "utf8");
      console.log("RENAMED:", rel, "(" + replacements.length + " tokens)");
      total++;
    }
  }
  console.log("Files renamed:", total);
  console.log(DRY ? "DRY RUN complete." : "DONE.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});