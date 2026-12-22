#!/usr/bin/env node
/**
 * Generates the three seed videos as synthetic clips with audio (needs ffmpeg).
 *
 * Usage: node scripts/generate_test_videos.mjs <media-dir>
 *        (or set MEDIA_FILES_DIR). <media-dir> is the backend's .dev-media.
 * Existing files are never overwritten.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

// [file name, video source, tone frequency in Hz]
const VIDEOS = [
  ["seed-video-1.mp4", "testsrc=size=1280x720:rate=30", 440],
  ["seed-video-2.mp4", "testsrc2=size=720x1280:rate=30", 554],
  ["seed-video-3.mp4", "smptebars=size=640x640:rate=30", 659],
];

const mediaDir = process.argv[2] || process.env.MEDIA_FILES_DIR;
if (!mediaDir) {
  console.error("Usage: node scripts/generate_test_videos.mjs <media-dir>");
  process.exit(1);
}

const outputDir = resolve(mediaDir, "videos", "seed");
mkdirSync(outputDir, { recursive: true });

for (const [name, source, frequency] of VIDEOS) {
  const target = join(outputDir, name);
  if (existsSync(target)) {
    console.log(`skip ${name}: already exists`);
    continue;
  }
  const { error, status } = spawnSync(
    "ffmpeg",
    [
      "-loglevel", "error",
      "-f", "lavfi", "-i", source,
      "-f", "lavfi", "-i", `sine=frequency=${frequency}`,
      "-t", "10",
      "-c:v", "libx264", "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-movflags", "+faststart",
      target,
    ],
    { stdio: "inherit" }
  );
  if (error || status !== 0) {
    console.error(error?.code === "ENOENT" ? "ffmpeg not found in PATH." : `ffmpeg failed for ${name}.`);
    process.exit(1);
  }
  console.log(`created ${target}`);
}
