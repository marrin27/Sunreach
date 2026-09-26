// stripSelfRefs.mjs
// Removes redundant `export const X = X;` self-references left behind by the
// automated rename pass. The function declarations already export the names.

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

  // Match `export const NAME = NAME;` possibly split across lines and
  // with CRLF line endings.
  const re = /export const (\w+) *= *[\s\S]*?\1 *;[ \t]*\r?\n/g;
  let totalFiles = 0;
  let totalReplacements = 0;
  for (const f of files) {
    const content = await fs.readFile(f, "utf8");
    let next = content;
    let m;
    const replacements = [];
    re.lastIndex = 0;
    while ((m = re.exec(content)) !== null) {
      replacements.push({ start: m.index, end: m.index + m[0].length });
    }
    if (replacements.length === 0) continue;
    for (let i = replacements.length - 1; i >= 0; i--) {
      const { start, end } = replacements[i];
      next = next.slice(0, start) + next.slice(end);
    }
    await fs.writeFile(f, next, "utf8");
    console.log("STRIPPED:", f.split(path.sep).join("/").replace(ROOT + "\\", ""));
    totalFiles++;
    totalReplacements += replacements.length;
  }
  console.log("Files cleaned:", totalFiles, "replacements:", totalReplacements);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});