// renameFeedUnderscore.mjs
// Renames remaining `POST_` / `Post_` / `post_` tokens that the earlier
// pass missed (it excluded `_`-prefixed matches). Excludes the unrelated
// "feedback" feature and known backward-compat alias surfaces.

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\Mario Rincón Sanz\\Documents\\PROYECTO\\app_noticias";

function toPosix(p) {
  return p.split(path.sep).join("/");
}
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function caseReplace(s) {
  return s.replace(/feed/gi, (m) =>
    m
      .split("")
      .map((c, i) => (c === c.toLowerCase() ? "post" : "POST")[i])
      .join("")
  );
}

// Skip the unrelated "feedback" feature and build artifacts.
function isSkipped(rel) {
  if (rel.split("/").some((s) => s.toLowerCase() === "feedback")) return true;
  if (rel.endsWith("useTransientFeedback.js")) return true;
  if (rel.startsWith("node_modules/") || rel.startsWith(".git/") || rel.startsWith("coverage/") || rel.startsWith("dist/") || rel.startsWith("build/")) return true;
  return false;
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
    if (rel === "" || rel.startsWith("node_modules/") || rel.startsWith(".git/") || rel.startsWith("coverage/") || rel.startsWith("dist/") || rel.startsWith("build/")) continue;
    if (e.isDirectory()) {
      acc.dirs.push(full);
      await walk(full, acc);
    } else if (e.isFile()) {
      acc.files.push(full);
    }
  }
}

async function main() {
  const acc = { dirs: [], files: [] };
  await walk(ROOT, acc);

  const exts = new Set([".js", ".jsx", ".mjs", ".cjs", ".css", ".json"]);
  const codeFiles = acc.files.filter((f) => {
    const rel = toPosix(path.relative(ROOT, f));
    const ext = path.extname(f).toLowerCase();
    if (!exts.has(ext)) return false;
    if (isSkipped(rel)) return false;
    return true;
  });

  // Match `feed` (any case) followed by `_`, but not `feedback`.
  const RE = /feed(?!back)(?=_)/gi;

  let totalFiles = 0;
  let totalReplacements = 0;
  for (const f of codeFiles) {
    const rel = toPosix(path.relative(ROOT, f));
    const content = await fs.readFile(f, "utf8");
    let original = content;
    let m;
    const replacements = [];
    RE.lastIndex = 0;
    while ((m = RE.exec(content)) !== null) {
      const replaced = caseReplace(m[0]);
      if (replaced !== m[0]) {
        replacements.push({ start: m.index, end: m.index + m[0].length, to: replaced });
      }
    }
    if (replacements.length === 0) continue;
    let result = content;
    for (let i = replacements.length - 1; i >= 0; i--) {
      const { start, end, to } = replacements[i];
      result = result.slice(0, start) + to + result.slice(end);
    }
    if (result !== original) {
      await fs.writeFile(f, result, "utf8");
      console.log("RENAMED:", rel, "(" + replacements.length + " tokens)");
      totalFiles++;
      totalReplacements += replacements.length;
    }
  }
  console.log("Files renamed:", totalFiles, "replacements:", totalReplacements);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});