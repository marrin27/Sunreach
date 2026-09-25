// renameFeedPosts.mjs
// Renames every file/dir whose name contains "feed" (case-insensitive) to
// "post", preserving the original case form, then updates module path
// specifiers in code/config so imports still resolve.
//
// Excludes the unrelated "feedback" feature (FeedbackToastRenderer,
// FeedbackContext, useTransientFeedback and their feedback/ directories).
//
// Idempotent: skips missing sources and existing targets. Run with
// DRY=1 to print the plan without writing.

import { promises as fs } from "node:fs";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\Mario Rincón Sanz\\Documents\\PROYECTO\\app_noticias";
const DRY = process.env.DRY === "1";

const EXCLUDE_FILES = new Set([
  "src/components/feedback/FeedbackToastRenderer.jsx",
  "src/components/feedback/context/FeedbackContext.jsx",
  "src/interfaces/Following/hooks/useTransientFeedback.js",
]);

function toPosix(p) {
  return p.split(path.sep).join("/");
}
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isFeedName(name) {
  return /feed/i.test(name);
}
function isExcluded(rel) {
  if (EXCLUDE_FILES.has(rel)) return true;
  const segs = rel.split("/");
  if (segs.some((s) => s.toLowerCase() === "feedback")) return true;
  return false;
}
function caseReplace(name) {
  return name.replace(/feed/gi, (m) =>
    m
      .split("")
      .map((c, i) => (c === c.toLowerCase() ? "post" : "POST")[i])
      .join("")
  );
}
function exists(p) {
  return existsSync(p);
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
    if (rel === "" || rel.startsWith("node_modules/") || rel.startsWith(".git/") || rel.startsWith(".kilo/") || rel.startsWith("coverage/")) continue;
    if (e.isDirectory()) {
      acc.dirs.push(full);
      await walk(full, acc);
    } else if (e.isFile()) {
      acc.files.push(full);
    }
  }
}

const map = new Map(); // oldBasename -> newBasename (for path-specifier updates)

async function renameDirsOnce() {
  const acc = { dirs: [], files: [] };
  await walk(ROOT, acc);
  const targets = acc.dirs
    .map((d) => ({ d, rel: toPosix(path.relative(ROOT, d)), name: path.basename(d) }))
    .filter((x) => isFeedName(x.name) && !isExcluded(x.rel))
    .sort((a, b) => b.d.length - a.d.length); // deepest first
  for (const { d, name } of targets) {
    const to = path.join(path.dirname(d), caseReplace(name));
    if (!exists(d)) {
      console.log("SKIP (missing dir):", d);
      continue;
    }
    if (exists(to)) {
      console.log("SKIP (target exists dir):", d, "->", to);
      continue;
    }
    if (!DRY) await fs.rename(d, to);
    console.log("MV dir:", toPosix(path.relative(ROOT, d)), "->", toPosix(path.relative(ROOT, to)));
    map.set(name, path.basename(to));
  }
  return targets.length;
}

async function renameFilesOnce() {
  const acc = { dirs: [], files: [] };
  await walk(ROOT, acc);
  const targets = acc.files
    .map((f) => ({ f, rel: toPosix(path.relative(ROOT, f)), name: path.basename(f) }))
    .filter((x) => isFeedName(x.name) && !isExcluded(x.rel));
  let n = 0;
  for (const { f, name } of targets) {
    const to = path.join(path.dirname(f), caseReplace(name));
    if (!exists(f)) {
      console.log("SKIP (missing file):", toPosix(path.relative(ROOT, f)));
      continue;
    }
    if (exists(to)) {
      console.log("SKIP (target exists file):", toPosix(path.relative(ROOT, f)), "->", toPosix(path.relative(ROOT, to)));
      continue;
    }
    if (!DRY) await fs.rename(f, to);
    console.log("MV file:", toPosix(path.relative(ROOT, f)), "->", toPosix(path.relative(ROOT, to)));
    map.set(name, path.basename(to));
    n++;
  }
  return n;
}

async function updateReferences() {
  const acc = { dirs: [], files: [] };
  await walk(ROOT, acc);
  const codeFiles = acc.files.filter((f) => {
    const rel = toPosix(path.relative(ROOT, f));
    if (rel.startsWith("node_modules/") || rel.startsWith(".git/")) return false;
    const ext = path.extname(f).toLowerCase();
    return [".js", ".jsx", ".mjs", ".cjs"].includes(ext);
  });

  // longest keys first to avoid partial overlaps
  const keys = Array.from(map.keys()).sort((a, b) => b.length - a.length);
  let totalReplacements = 0;
  for (const f of codeFiles) {
    const rel = toPosix(path.relative(ROOT, f));
    let content = await fs.readFile(f, "utf8");
    let original = content;
    for (const key of keys) {
      const value = map.get(key);
      const re = new RegExp(`([/\\\\])${escapeRegex(key)}(?=[^A-Za-z0-9_]|$)`, "g");
      content = content.replace(re, `$1${value}`);
    }
    if (content !== original) {
      if (!DRY) await fs.writeFile(f, content, "utf8");
      console.log("UPDATED refs:", rel);
      totalReplacements++;
    }
  }
  console.log("Files with reference updates:", totalReplacements);
}

async function main() {
  console.log("=== Phase 1: rename directories (deepest first) ===");
  let d = 0;
  d += await renameDirsOnce();
  // in case nested dirs remained (shouldn't, but be safe)
  let guard = 0;
  while (d > 0 && guard < 50) {
    const before = d;
    d = await renameDirsOnce();
    if (d === 0) break;
    guard++;
  }

  console.log("=== Phase 2: rename files ===");
  await renameFilesOnce();

  console.log("=== Phase 3: update path specifiers ===");
  await updateReferences();

  console.log("=== Token map (" + map.size + " entries) ===");
  for (const [k, v] of map.entries()) console.log(`  ${k} -> ${v}`);
  console.log(DRY ? "DRY RUN complete (no writes)." : "DONE.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});