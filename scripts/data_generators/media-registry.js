// media-registry.js
// Shared helper for the Sunreach data generators. Every image/video comes from
// here as a document of the backend `media` collection, with EXACTLY the
// fields MediaService.upload_file() stores:
//
//   id, object_key, original_filename, content_type, size_bytes, sha256,
//   status, created_at   (+ created_by, see below)
//
// There is no `_id` (Mongo generates it) and NO `url`: the backend never
// stores it, it resolves it on every read with MediaStorage.get_url(). The
// URL is still returned by image()/video() for convenience (posts/users embed
// it), and it is built like LocalMediaStorage.get_url():
//
//   {PUBLIC_BASE_URL}{LOCAL_MEDIA_ROUTE}/{object_key}
//
// FIXED POOL: instead of inventing a new media document per use, the registry
// exposes a small, fixed set of assets (7 images + 3 videos). Ids, object keys
// and filenames are deterministic, so every run produces the SAME documents
// and the SAME URLs, and every post/user simply recycles them:
//
//   images/seed/seed-image-1.png ... seed-image-7.png
//   videos/seed/seed-video-1.mp4 ... seed-video-3.mp4
//
// The pool docs have no `created_by`: they are shared by many users, and the
// backend only lets the uploader delete a media (delete_media checks
// created_by, and deleting also removes the file from storage), so the shared
// assets can never be deleted through the API (403 for everybody).
//
// SANDBOX: to exercise delete_media safely there is a second, tiny set of
// deletable media (addSandbox), NOT referenced by any post/user, with fixed
// ids and owned by the first two generated users:
//
//   images/sandbox/sandbox-image-{1..4}.png   (1,2 -> user A; 3,4 -> user B)
//   videos/sandbox/sandbox-video-{1,2}.mp4    (1 -> user A; 2 -> user B)
//   images/sandbox/sandbox-image-deleted.png  (status "deleted", user A: GET -> 404)
//
// No dependencies (does not need faker), so it can be required from any
// generator.
//
// Environment variables (all optional):
//   PUBLIC_BASE_URL    default http://localhost:8000       (same as backend)
//   LOCAL_MEDIA_ROUTE  default /simulated-media            (same as backend)
//   MEDIA_JSON         default media.json  -> file where the pool docs are
//                      merged (by id), so users/posts/forums generators run
//                      separately still end up in ONE collection file.
//   MEDIA_EXTENDED_JSON  set to 1 to write dates as {"$date": "..."} (real BSON
//                      Dates when imported with mongoimport). Default: plain
//                      ISO strings, like the rest of the seed files.
//   MEDIA_FILES_DIR    if set (e.g. ../backend/.dev-media), the 7 placeholder
//                      PNGs are written at {dir}/{object_key}, so the image
//                      URLs actually resolve and size_bytes / sha256 are real.
//                      Videos are NOT generated: drop your own 3 files at
//                      {dir}/videos/seed/seed-video-{1..3}.mp4. When they are
//                      present, their real size_bytes / sha256 are used.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { readJson } from './json-io.js';

const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || 'http://localhost:8000').replace(/\/+$/, '');
const MEDIA_ROUTE = '/' + (process.env.LOCAL_MEDIA_ROUTE || '/simulated-media').replace(/^\/+|\/+$/g, '');
const MEDIA_JSON = process.env.MEDIA_JSON || 'media.json';
const MEDIA_FILES_DIR = process.env.MEDIA_FILES_DIR || '../../backend/.dev-media';
const EXTENDED_JSON = process.env.MEDIA_EXTENDED_JSON === '1';

const dateValue = (d) => (EXTENDED_JSON ? { $date: d.toISOString() } : d.toISOString());

// ---- fixed pool definition --------------------------------------------------
const SEED_DIR = 'seed';
const SEED_CREATED_AT = new Date('2024-08-01T00:00:00.000Z');

// One solid color per image so they are visually distinguishable.
const IMAGE_COLORS = [
  [200, 70, 70],
  [70, 130, 200],
  [80, 170, 110],
  [220, 170, 60],
  [140, 90, 190],
  [60, 170, 180],
  [120, 120, 120],
];
const VIDEO_COUNT = 3;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---- minimal PNG encoder (solid color) -------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function solidPng(width, height, [r, g, b]) {
  const row = Buffer.alloc(1 + width * 3); // filter byte 0 + RGB pixels
  for (let x = 0; x < width; x++) {
    row[1 + x * 3] = r;
    row[2 + x * 3] = g;
    row[3 + x * 3] = b;
  }
  const raw = Buffer.concat(Array(height).fill(row));
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---- pool ------------------------------------------------------------------
// Deterministic 32-hex id (same shape as uuid4().hex), stable across runs.
const seedId = (name) => crypto.createHash('sha256').update(`sunreach-seed:${name}`).digest('hex').slice(0, 32);

const destOf = (objectKey) => path.resolve(process.cwd(), MEDIA_FILES_DIR, objectKey);

const SANDBOX_DIR = 'sandbox';
const SANDBOX_COLORS = [[230, 120, 40], [40, 90, 150], [150, 60, 110], [90, 140, 60]];

// Adds owner / soft-delete fields shared by every doc builder.
function finishDoc(doc, { status, createdBy }) {
  if (createdBy) doc.created_by = String(createdBy);
  if (status === 'deleted') {
    // Same shape as MediaRepository.mark_deleted()
    doc.deleted_at = dateValue(new Date(SEED_CREATED_AT.getTime() + 24 * 3600 * 1000));
  }
  return doc;
}

// `dir` is the folder under images|videos ('seed' for the shared pool,
// 'sandbox' for the deletable test media); `name` is the filename without
// extension; `idKey` feeds the deterministic id.
function makeImage({ dir, name, idKey, color, status = 'ready', createdBy }) {
  const bytes = solidPng(640, 360, color);
  const doc = finishDoc(
    {
      id: seedId(idKey),
      object_key: `images/${dir}/${name}.png`,
      original_filename: `${name}.png`,
      content_type: 'image/png',
      size_bytes: bytes.length,
      sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
      status,
      created_at: dateValue(SEED_CREATED_AT),
    },
    { status, createdBy },
  );
  // A deleted media has no object in storage, so no file is written for it.
  return { doc, bytes: status === 'ready' ? bytes : null };
}

function makeVideo({ dir, name, idKey, n, createdBy }) {
  const id = seedId(idKey);
  const objectKey = `videos/${dir}/${name}.mp4`;
  let sizeBytes = 5_000_000 + n * 1_000_000; // fixed placeholder
  let sha256 = crypto.createHash('sha256').update(id).digest('hex');
  // Use the real file stats when the video has been dropped into the media dir.
  if (MEDIA_FILES_DIR && fs.existsSync(destOf(objectKey))) {
    const bytes = fs.readFileSync(destOf(objectKey));
    sizeBytes = bytes.length;
    sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
  }
  const doc = finishDoc(
    {
      id,
      object_key: objectKey,
      original_filename: `${name}.mp4`,
      content_type: 'video/mp4',
      size_bytes: sizeBytes,
      sha256,
      status: 'ready',
      created_at: dateValue(SEED_CREATED_AT),
    },
    { status: 'ready', createdBy },
  );
  return { doc };
}

const IMAGES = IMAGE_COLORS.map((color, i) =>
  makeImage({ dir: SEED_DIR, name: `seed-image-${i + 1}`, idKey: `image-${i + 1}`, color }),
);
const VIDEOS = Array.from({ length: VIDEO_COUNT }, (_, i) =>
  makeVideo({ dir: SEED_DIR, name: `seed-video-${i + 1}`, idKey: `video-${i + 1}`, n: i + 1 }),
);

// Same as LocalMediaStorage.get_url(); only for embedding in posts/users.
const urlOf = (doc) =>
  `${PUBLIC_BASE_URL}${MEDIA_ROUTE}/${doc.object_key.split('/').map(encodeURIComponent).join('/')}`;

// Random member of `pool`, avoiding the ids in `exclude` when possible (e.g. so
// one post does not repeat the same image, or a user's avatar != their cover).
function pickFrom(pool, exclude = []) {
  const skip = new Set(exclude);
  const docs = pool.map((p) => p.doc);
  const candidates = docs.filter((d) => !skip.has(d.id));
  const doc = pick(candidates.length ? candidates : docs);
  return { ...doc, url: urlOf(doc) };
}

// ---- registry --------------------------------------------------------------
function createMediaRegistry() {
  const sandbox = []; // deletable test media, filled by addSandbox()

  return {
    docs: [...IMAGES, ...VIDEOS].map((p) => p.doc),
    // The 10 fixed pool entries WITH their url (used by migrate-media.js to
    // recognise values that already point to the pool).
    pool: () => [...IMAGES, ...VIDEOS].map((p) => ({ ...p.doc, url: urlOf(p.doc) })),
    image: ({ exclude } = {}) => pickFrom(IMAGES, exclude),
    video: ({ exclude } = {}) => pickFrom(VIDEOS, exclude),

    // Deletable test media (see header). Owners are the first two ids of
    // `ownerIds` (user _ids). Returns, per owner, the media ids they own, so
    // the caller can tell which accounts to log in with.
    addSandbox(ownerIds = []) {
      sandbox.length = 0;
      const summary = [];
      ownerIds.slice(0, 2).forEach((ownerId, i) => {
        const items = [];
        for (const k of [2 * i + 1, 2 * i + 2]) {
          items.push(
            makeImage({
              dir: SANDBOX_DIR,
              name: `sandbox-image-${k}`,
              idKey: `sandbox-image-${k}`,
              color: SANDBOX_COLORS[k - 1],
              createdBy: ownerId,
            }),
          );
        }
        items.push(
          makeVideo({
            dir: SANDBOX_DIR,
            name: `sandbox-video-${i + 1}`,
            idKey: `sandbox-video-${i + 1}`,
            n: i + 1,
            createdBy: ownerId,
          }),
        );
        if (i === 0) {
          // Already soft-deleted: GET /media/{id} must answer 404.
          items.push(
            makeImage({
              dir: SANDBOX_DIR,
              name: 'sandbox-image-deleted',
              idKey: 'sandbox-image-deleted',
              color: [100, 100, 100],
              status: 'deleted',
              createdBy: ownerId,
            }),
          );
        }
        sandbox.push(...items);
        summary.push({ ownerId: String(ownerId), mediaIds: items.map((p) => p.doc.id) });
      });
      return summary;
    },

    // Merge the whole fixed pool (+ sandbox, if added in this run) into
    // MEDIA_JSON (by id) and, if MEDIA_FILES_DIR is set, write the placeholder
    // PNGs. The pool is always written in full, even if a given run did not
    // reference every asset.
    flush() {
      const target = path.resolve(process.cwd(), MEDIA_JSON);
      let existing = [];
      try {
        existing = fs.existsSync(target) ? readJson(target) : [];
      } catch (e) {
        // first run or unreadable file: start fresh
      }
      const byId = new Map(existing.map((d) => [d.id, d]));
      const all = [...IMAGES, ...VIDEOS, ...sandbox];
      const docs = all.map((p) => p.doc);
      for (const d of docs) byId.set(d.id, d);
      fs.writeFileSync(target, JSON.stringify([...byId.values()], null, 2));

      if (MEDIA_FILES_DIR) {
        for (const { doc, bytes } of all) {
          if (!bytes) continue; // videos and deleted media have no generated file
          const dest = destOf(doc.object_key);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, bytes);
        }
        const missing = VIDEOS.map((v) => v.doc.object_key).filter((k) => !fs.existsSync(destOf(k)));
        if (missing.length) {
          process.stderr.write(
            `\nMissing video files (add them manually under ${MEDIA_FILES_DIR}):\n  ${missing.join('\n  ')}\n`,
          );
        }
      }
      return { file: target, total: byId.size, added: docs.length };
    },
  };
}

// Shape stored inside posts: keeps the old fields (type, url, alt, _id) so
// the current frontend keeps working, and adds `mediaId` to link the
// attachment to its document in the `media` collection.
function mediaAttachment(doc, { alt = '' } = {}) {
  const isVideo = doc.content_type.startsWith('video/');
  const item = { type: isVideo ? 'video' : 'image', mediaId: doc.id, url: doc.url };
  if (!isVideo) item.alt = alt;
  return item;
}

export { createMediaRegistry, mediaAttachment };
