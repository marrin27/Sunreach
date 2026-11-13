// migrate-media.js
// Migrates EXISTING seed JSON files to the fixed media pool of
// media-registry.js WITHOUT regenerating them: every _id, authorId,
// container.id, createdByUserId... is left untouched, so all relations between
// collections stay valid. Only these things change:
//
//   users.json   avatarUrl / coverImage (when not null) -> pool image URLs
//                (a user's avatar and cover are never the same image).
//   forums.json  bannerUrl (when not null)               -> pool image URL.
//   posts.json   attachments.media (and pages[].attachments.media) -> pool
//                items + `mediaId`; link preview images -> pool image; link
//                urls -> the .example urls used by generate-posts.js; every
//                news post that had neither media nor links gets one or the
//                other (same rule as generate-posts.js).
//   any other    every string that is a /simulated-media/ url (and the
//   file         { type, url } objects that hold one) -> pool, so comments,
//                lists, notifications... can be passed too.
//
// It is idempotent: values that already point to the pool are not touched.
// Also writes media.json (pool + sandbox media owned by the first two users of
// the users file, see media-registry.js) and, with MEDIA_FILES_DIR, the PNGs.
//
// Usage:
//   node migrate-media.js [--dry] file1.json file2.json ...
//   node migrate-media.js users.json forums.json posts.json post-comments.json
//
// Files are recognised by name: users*.json, forums*.json, posts*.json (any
// other name gets the generic treatment). Each file is rewritten in place after
// saving a copy as <file>.bak (kept if it already exists). --dry only reports.
//
// Env vars: same as media-registry.js (MEDIA_FILES_DIR, MEDIA_JSON,
// MEDIA_EXTENDED_JSON, PUBLIC_BASE_URL, LOCAL_MEDIA_ROUTE).

import fs from 'node:fs';
import path from 'node:path';
import { createMediaRegistry, mediaAttachment } from './media-registry.js';

const args = process.argv.slice(2);
const DRY = args.includes('--dry');
const FILES = args.filter((a) => !a.startsWith('--'));

if (!FILES.length) {
  console.error('Usage: node migrate-media.js [--dry] users.json forums.json posts.json [other.json ...]');
  process.exit(1);
}

const media = createMediaRegistry();
const POOL = media.pool();
const POOL_BY_URL = new Map(POOL.map((d) => [d.url, d]));
const POOL_BY_ID = new Map(POOL.map((d) => [d.id, d]));
const MEDIA_URL_RE = /^https?:\/\/.*\/simulated-media\/(images|videos)\//;

const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const chance = (p) => Math.random() < p;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
function randomHexId(len) {
  let s = '';
  for (let i = 0; i < len; i++) s += '0123456789abcdef'[Math.floor(Math.random() * 16)];
  return s;
}

const ALT_POOL = [
  'Crowd gathered outside a city hall.',
  'Map with highlighted neighborhood alerts.',
  'Volunteers coordinating at a community center.',
  'Rain over a busy street.',
];

// Same templates as generate-posts.js.
const LINK_TEMPLATES = [
  ['https://energy-agency.example/reports/world-energy-outlook', 'World Energy Outlook', 'energy-agency.example', 'Solar panels under a sunset sky.'],
  ['https://health-org.example/publications/seasonal-flu-guidance', 'Seasonal Flu Guidance', 'health-org.example', 'Clinic waiting room with informational posters.'],
  ['https://census-bureau.example/housing-report', 'National Housing Report', 'census-bureau.example', 'Aerial view of a residential neighborhood.'],
  ['https://weather-service.example/regional-outlook', 'Regional Weather Outlook', 'weather-service.example', 'Satellite image of a storm system.'],
  ['https://www.transit-authority.example/service-updates', 'Service Updates', 'transit-authority.example', 'Subway platform with an arriving train.'],
];

const stats = {};
const bump = (file, key, n = 1) => {
  stats[file] = stats[file] || {};
  stats[file][key] = (stats[file][key] || 0) + n;
};

// ---- users / forums --------------------------------------------------------
function migrateUsers(users, file) {
  for (const u of users) {
    const avatar = u.avatarUrl ? POOL_BY_URL.get(u.avatarUrl) || media.image() : null;
    if (avatar && u.avatarUrl !== avatar.url) {
      u.avatarUrl = avatar.url;
      bump(file, 'avatars');
    }
    if (u.coverImage) {
      let cover = POOL_BY_URL.get(u.coverImage);
      if (!cover || (avatar && cover.id === avatar.id)) {
        cover = media.image({ exclude: avatar ? [avatar.id] : [] });
        u.coverImage = cover.url;
        bump(file, 'covers');
      }
    }
  }
}

function migrateForums(forums, file) {
  for (const f of forums) {
    if (f.bannerUrl && !POOL_BY_URL.has(f.bannerUrl)) {
      f.bannerUrl = media.image().url;
      bump(file, 'banners');
    }
  }
}

// ---- posts -----------------------------------------------------------------
// Rewrites one media list in place; items already in the pool are kept.
function migrateMediaList(list, file) {
  const used = list.map((i) => i.mediaId).filter((id) => POOL_BY_ID.has(id));
  list.forEach((item, idx) => {
    if (POOL_BY_ID.has(item.mediaId) && POOL_BY_URL.has(item.url)) return;
    const isVideo = item.type === 'video' || /\/videos\//.test(item.url || '');
    const doc = isVideo ? media.video({ exclude: used }) : media.image({ exclude: used });
    used.push(doc.id);
    // Keep alt (images only) and _id; drop nothing else.
    const rebuilt = mediaAttachment(doc, { alt: isVideo ? '' : item.alt ?? '' });
    if (item._id) rebuilt._id = item._id;
    else rebuilt._id = randomHexId(24);
    list[idx] = rebuilt;
    bump(file, 'media items');
  });
}

function newMedia(count) {
  const items = [];
  const used = [];
  for (let i = 0; i < count; i++) {
    const doc = chance(0.15) ? media.video({ exclude: used }) : media.image({ exclude: used });
    used.push(doc.id);
    const item = mediaAttachment(doc, { alt: chance(0.4) ? pick(ALT_POOL) : '' });
    item._id = randomHexId(24);
    items.push(item);
  }
  return items;
}

function newLink() {
  const [url, title, siteName, imageAlt] = pick(LINK_TEMPLATES);
  return { _id: randomHexId(24), url, title, image: media.image().url, imageAlt, siteName };
}

function migrateLinks(links, file) {
  for (const link of links) {
    const tpl = LINK_TEMPLATES.find((t) => t[1] === link.title);
    if (tpl && link.url !== tpl[0]) {
      link.url = tpl[0];
      link.siteName = tpl[2];
      bump(file, 'link urls');
    }
    if (link.image && !POOL_BY_URL.has(link.image)) {
      link.image = media.image().url;
      bump(file, 'link images');
    }
  }
}

function migratePosts(posts, file) {
  for (const p of posts) {
    p.attachments = p.attachments || {};
    p.attachments.links = p.attachments.links || [];
    p.attachments.media = p.attachments.media || [];

    migrateMediaList(p.attachments.media, file);
    migrateLinks(p.attachments.links, file);

    const subtype = p.type === 'news' ? p.newsData : p.opinionData;
    for (const page of (subtype && subtype.pages) || []) {
      page.attachments = page.attachments || { links: [], media: [] };
      migrateMediaList(page.attachments.media || [], file);
      migrateLinks(page.attachments.links || [], file);
    }

    // News posts need at least one media item or one link.
    if (p.type === 'news' && !p.attachments.media.length && !p.attachments.links.length) {
      const count = rnd(0, 3);
      if (count === 0) p.attachments.links = [newLink()];
      else p.attachments.media = newMedia(count);
      bump(file, count === 0 ? 'empty posts -> link' : 'empty posts -> media');
    }
  }
}

// ---- generic safety net (any file, also run after the structured pass) ------
const urlMemo = new Map(); // old url -> pool doc, so the same old url maps to the same asset

function poolFor(oldUrl) {
  if (!urlMemo.has(oldUrl)) {
    urlMemo.set(oldUrl, /\/videos\//.test(oldUrl) ? media.video() : media.image());
  }
  return urlMemo.get(oldUrl);
}

function walk(value, file) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => {
      if (typeof v === 'string' && MEDIA_URL_RE.test(v) && !POOL_BY_URL.has(v)) {
        value[i] = poolFor(v).url;
        bump(file, 'other urls');
      } else walk(v, file);
    });
  } else if (value && typeof value === 'object') {
    // { type: image|video, url } attachments also get their mediaId.
    if (typeof value.url === 'string' && MEDIA_URL_RE.test(value.url) && !POOL_BY_URL.has(value.url)) {
      const doc = poolFor(value.url);
      value.url = doc.url;
      if (value.type === 'image' || value.type === 'video') value.mediaId = doc.id;
      bump(file, 'other urls');
    }
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string' && MEDIA_URL_RE.test(v) && !POOL_BY_URL.has(v)) {
        value[k] = poolFor(v).url;
        bump(file, 'other urls');
      } else walk(v, file);
    }
  }
}

// ---- run -------------------------------------------------------------------
const loaded = FILES.map((file) => {
  const data = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), file), 'utf8'));
  return { file, data, base: path.basename(file).toLowerCase() };
});

for (const { file, data, base } of loaded) {
  if (base.startsWith('users')) migrateUsers(data, file);
  else if (base.startsWith('forums')) migrateForums(data, file);
  else if (base.startsWith('posts')) migratePosts(data, file);
  walk(data, file);
  stats[file] = stats[file] || {};
}

const usersFile = loaded.find((l) => l.base.startsWith('users'));
let sandbox = [];
if (usersFile) sandbox = media.addSandbox(usersFile.data.map((u) => u._id));

if (!DRY) {
  for (const { file, data } of loaded) {
    const target = path.resolve(process.cwd(), file);
    if (!fs.existsSync(`${target}.bak`)) fs.copyFileSync(target, `${target}.bak`);
    fs.writeFileSync(target, JSON.stringify(data, null, 2));
  }
  const info = media.flush();
  console.log(`media.json: ${info.added} docs written -> ${info.file} (${info.total} total)`);
}

console.log(DRY ? '\n[dry run: nothing written]' : '\nMigrated (backups: <file>.bak):');
for (const file of FILES) {
  const parts = Object.entries(stats[file]).map(([k, v]) => `${k}: ${v}`);
  console.log(`  ${file}: ${parts.length ? parts.join(', ') : 'nothing to change'}`);
}
for (const { ownerId, mediaIds } of sandbox) {
  const owner = usersFile.data.find((u) => u._id === ownerId);
  console.log(`Sandbox media owned by ${owner.email}: ${mediaIds.join(', ')}`);
}
