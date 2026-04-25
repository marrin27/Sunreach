import fs from "node:fs/promises";
import path from "node:path";

const profileRoot = path.resolve("src/interfaces/Profile");
const allowedExtensions = new Set([".js", ".jsx", ".ts", ".tsx", ".css"]);

const partsToCentralPattern = /(from|import\()\s*['"][^'"]*Profile\.module\.css['"]/;
const centralToPartsPattern = /(from|import\()\s*['"][^'"]*parts\/.+\.module\.css['"]/;

async function walkFiles(directoryPath) {
  const directoryEntries = await fs.readdir(directoryPath, { withFileTypes: true });
  const nestedEntries = await Promise.all(
    directoryEntries.map(async (entry) => {
      const absolutePath = path.join(directoryPath, entry.name);
      if (entry.isDirectory()) {
        return walkFiles(absolutePath);
      }
      if (!allowedExtensions.has(path.extname(entry.name))) {
        return [];
      }
      return [absolutePath];
    })
  );
  return nestedEntries.flat();
}

async function collectViolations({ files, includePath, pattern }) {
  const violations = [];

  for (const absolutePath of files) {
    const relativePath = path.relative(process.cwd(), absolutePath);
    if (!includePath(relativePath)) {
      continue;
    }

    const content = await fs.readFile(absolutePath, "utf8");
    const lines = content.split(/\r?\n/);
    lines.forEach((line, index) => {
      if (pattern.test(line)) {
        violations.push(`${relativePath}:${index + 1}:${line.trim()}`);
      }
    });
  }

  return violations;
}

function printViolations(header, violations) {
  if (violations.length === 0) {
    return false;
  }
  console.error(header);
  violations.forEach((violation) => console.error(violation));
  return true;
}

async function main() {
  const files = await walkFiles(profileRoot);

  const partsToCentralViolations = await collectViolations({
    files,
    includePath: (relativePath) => relativePath.includes("src/interfaces/Profile/parts/"),
    pattern: partsToCentralPattern,
  });

  const centralToPartsViolations = await collectViolations({
    files,
    includePath: (relativePath) => relativePath.startsWith("src/interfaces/Profile/"),
    pattern: centralToPartsPattern,
  });

  const hasPartsToCentral = printViolations(
    "❌ Found forbidden imports from Profile parts into Profile.module.css",
    partsToCentralViolations
  );

  if (!hasPartsToCentral) {
    console.log("✅ No imports from Profile parts into Profile.module.css");
  }

  const hasCentralToParts = printViolations(
    "❌ Found forbidden imports from Profile shell into part module CSS",
    centralToPartsViolations
  );

  if (!hasCentralToParts) {
    console.log("✅ No imports from Profile shell into part module CSS");
  }

  if (hasPartsToCentral || hasCentralToParts) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
