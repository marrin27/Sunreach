import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const ROOTS = ["src"];
const EXTENSIONS = new Set([".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx"]);
const FORBIDDEN_PATTERNS = [
  { label: "viewport debug marker", pattern: /viewport-debug/ },
  { label: "console.log/debug/info", pattern: /console\.(log|debug|info)\s*\(/ },
];

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
      continue;
    }

    if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

const existingRoots = ROOTS.filter((root) => existsSync(root));
const checkedFiles = (await Promise.all(existingRoots.map(collectFiles))).flat();
const violations = [];

for (const file of checkedFiles) {
  const content = await readFile(file, "utf8");
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    FORBIDDEN_PATTERNS.forEach(({ label, pattern }) => {
      if (pattern.test(line)) {
        violations.push(`${file}:${index + 1} ${label}: ${line.trim()}`);
      }
    });
  });
}

if (violations.length > 0) {
  console.error("Debug console checks failed:");
  violations.forEach((violation) => console.error(violation));
  process.exit(1);
}

console.log(`No debug console output found in ${checkedFiles.length} source files`);
