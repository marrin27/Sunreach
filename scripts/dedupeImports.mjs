// dedupeImports.mjs
// Removes duplicate named imports within a single `import { ... }` block
// (e.g. `import { A, B, A }` -> `import { A, B }`), which the automated rename
// pass introduced by matching the same identifier twice.

import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\Mario Rincón Sanz\\Documents\\PROYECTO\\app_noticias\\src";

async function walk(dir, acc) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      await walk(full, acc);
    } else if (e.isFile()) {
      const ext = path.extname(full).toLowerCase();
      if ([".js", ".jsx", ".mjs", ".cjs"].includes(ext)) acc.push(full);
    }
  }
}

async function main() {
  const files = [];
  await walk(ROOT, files);

  // Matches `import { ... }` blocks, capturing the inner content.
  const re = /import\s*\{([^}]*)\}/g;
  let totalFiles = 0;
  for (const f of files) {
    const content = await fs.readFile(f, "utf8");
    let next = content;
    let changed = false;
    re.lastIndex = 0;
    let m;
    const replacements = [];
    while ((m = re.exec(content)) !== null) {
      const inner = m[1];
      const names = inner.split(",").map((s) => s.trim()).filter(Boolean);
      const seen = new Set();
      const deduped = [];
      for (const n of names) {
        const base = n.replace(/\s+as\s+\S+$/, "").trim();
        if (seen.has(base)) continue;
        seen.add(base);
        deduped.push(n);
      }
      if (deduped.length !== names.length) {
        replacements.push({
          start: m.index,
          end: m.index + m[0].length,
          to: `import { ${deduped.join(", ")} }`,
        });
      }
    }
    if (replacements.length === 0) continue;
    for (let i = replacements.length - 1; i >= 0; i--) {
      const { start, end, to } = replacements[i];
      next = next.slice(0, start) + to + next.slice(end);
    }
    await fs.writeFile(f, next, "utf8");
    console.log("DEDUPED:", f.split(path.sep).join("/").replace(ROOT + "\\", ""));
    totalFiles++;
  }
  console.log("Files deduped:", totalFiles);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});