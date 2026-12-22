// generate-comments.js
// Generates plausible comment records for Sunreach, matching
// the exact schema observed in the sample JSON (parentComment, text, likes,
// dislikes, optional isVerified, timestamps, postId, authorId).
//
// Same principles as the other generators:
// - All content in English.
// - Wide variety for test coverage: root comments and threaded replies
//   two levels (a reply to a reply is another reply of the root that opens
//   with an "@handle" mention), multiple reply "branches" off the same
//   root, posts with zero comments and posts with many, an occasional
//   verified-comment flag (matching how it only ever appears as `true` and
//   is otherwise omitted rather than `false`), like/dislike ranges that
//   taper off the deeper a reply sits in the thread.
// - postId and authorId are pulled from real posts/users JSON files, and
//   only PUBLISHED posts get comments, so the dataset stays referentially
//   consistent and realistic. If either file cannot be loaded the script
//   aborts instead of inventing ids that would not exist elsewhere.
//
// Usage:
//   node generate-comments.js [count] [postsJsonPath] [usersJsonPath] > output.json
//   node generate-comments.js 60 posts.json users.json > post-comments.json

import { fakerEN as F } from '@faker-js/faker';
import { readJson } from './json-io.js';

const TARGET_COUNT = parseInt(process.argv[2] || '50', 10);
const POSTS_PATH = process.argv[3] || 'posts.json';
const USERS_PATH = process.argv[4] || 'users.json';

function randomHexId(len) {
  let s = '';
  const chars = '0123456789abcdef';
  for (let i = 0; i < len; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const loadJson = (filePath) => readJson(filePath);

const posts = loadJson(POSTS_PATH);
const users = loadJson(USERS_PATH);

// Fail loudly instead of inventing ids that would not exist in the other collections.
if (!Array.isArray(posts) || !Array.isArray(users)) {
  console.error(`Could not load "${POSTS_PATH}" and/or "${USERS_PATH}" (resolved against ${process.cwd()}).`);
  process.exit(1);
}

const POST_IDS = posts.filter((p) => !p.status || p.status === 'published').map((p) => p._id);
const USER_IDS = users.map((u) => u._id).filter(Boolean);
const MENTION_BY_USER_ID = new Map(
  users
    .filter((user) => user._id && user.handle)
    .map((user) => [String(user._id), `@${String(user.handle).replace(/^@/, '')}`]),
);

if (!POST_IDS.length || !USER_IDS.length) {
  console.error('Need at least one published post and one user to generate comments.');
  process.exit(1);
}

// Root-level comment openers, spanning questions, reactions, added context
// and mild pushback — the kinds of top-level comments real threads have.
const ROOT_TEMPLATES = [
  'Worth noting: the draft includes binding efficiency targets. That could reshape utility investment plans for next year.',
  'Did any country push back? If Germany is dragging its feet, this won\u2019t get past the headline.',
  'Link to the working paper with the regional impact breakdown.',
  'Added a collaborative map with the stops still running and the shuttle bus reinforcements.',
  'Good summary. It\u2019s important they clarify the extra budget for tree pits.',
  'Really like the emergency-clause approach here. Curious how the trigger actually gets measured.',
  'Good coverage. Any estimate of how much the bill will go up under the new cap?',
  'Anyone know how many shuttle buses they\u2019re actually adding? Rush hour is already a mess.',
  'In our neighborhood the real issue isn\u2019t drainage, it\u2019s the lack of trees in the new developments.',
  'This matches what we heard at the community meeting last week — good to see it confirmed.',
  'Does this apply to existing contracts too, or only new ones signed after the announcement?',
  'Sharing a quick form so residents can report outages directly — opening it up at 10am.',
  'The pilot program starts in three critical nodes. We\u2019ll share startup metrics as they come in.',
  'Uploading a CSV with the import scenarios. Includes assumptions and sources.',
  'Reminder that the review board meets again next Thursday — public comment is open until then.',
  'Can someone confirm whether this covers the northern routes as well?',
];

// Reply templates — phrased so they read naturally as a response to a
// parent comment, without needing to know its exact wording.
const REPLY_TEMPLATES = [
  'We\u2019re updating the live spreadsheet with expected consumption by country.',
  'Distributors are already requesting an urgent briefing to understand how to report the new cap.',
  'If they lock in a quarterly review, every regional energy budget will need a rewrite.',
  'Poland asked for a safeguard for heavy industry. Germany signed on once the audit clause was added.',
  'There\u2019s a public tracking board running now. We added questions about the rate impact.',
  'Confirmed the reinforcements include overnight lines during the closure. Map is updated.',
  'It depends on the region — areas with more renewables benefit more from the cap.',
  'The draft says it triggers off a blended spot-and-futures index. Not trivial to model.',
  'Budget includes a line item for replacing empty tree pits — that wasn\u2019t in the previous plan.',
  'That matches what I heard too, though the timeline seems optimistic.',
  'Good question — I don\u2019t think that\u2019s been clarified yet, might be worth asking at the next session.',
  'From what I can tell, yes, it applies retroactively but only starting next billing cycle.',
  'Following up on this: the working group posted their notes, worth a read.',
  'Same here, been tracking this for weeks and the numbers keep shifting.',
];

function basePostTimestamp() {
  return F.date.between({ from: '2024-09-01T00:00:00.000Z', to: '2024-11-01T00:00:00.000Z' });
}

function likesForDepth(depth) {
  // Root comments get the widest range; replies taper off the deeper they go.
  const ranges = [
    [10, 250], // root
    [5, 90], // depth 1 reply
    [2, 40], // depth 2 reply
  ];
  const [min, max] = ranges[Math.min(depth, ranges.length - 1)];
  return F.number.int({ min, max });
}

function withMention(text, userId) {
  const mention = userId ? MENTION_BY_USER_ID.get(String(userId)) : null;
  return mention ? `${mention} ${text}` : text;
}

function makeComment(postId, parentComment, depth, timestamp, mentionUserId = null) {
  const likes = likesForDepth(depth);
  const dislikes = F.number.int({ min: 0, max: Math.max(1, Math.round(likes * 0.08)) });
  const eligibleAuthors = mentionUserId
    ? USER_IDS.filter((userId) => String(userId) !== String(mentionUserId))
    : USER_IDS;
  const authorId = F.helpers.arrayElement(eligibleAuthors.length ? eligibleAuthors : USER_IDS);
  const record = {
    _id: randomHexId(24),
    parentComment,
    text: withMention(F.helpers.arrayElement(depth === 0 ? ROOT_TEMPLATES : REPLY_TEMPLATES), mentionUserId),
    likes,
    dislikes,
    createdAt: timestamp.toISOString(),
    updatedAt: timestamp.toISOString(),
    postId,
    authorId,
  };
  // isVerified only ever appears as `true` in the real data — never as
  // `false` — so we only attach the key when it applies.
  if (F.datatype.boolean(0.06)) record.isVerified = true;
  return record;
}

function makeThread(postId, postBaseDate, maxDepth) {
  const thread = [];
  let cursor = new Date(postBaseDate.getTime() + F.number.int({ min: 3, max: 20 }) * 60000);

  const root = makeComment(postId, null, 0, cursor);
  thread.push(root);

  // Number of direct replies to this root comment.
  const replyCount = F.number.int({ min: 0, max: 5 });
  let lastParentForNesting = root;

  for (let i = 0; i < replyCount; i++) {
    cursor = new Date(cursor.getTime() + F.number.int({ min: 1, max: 8 }) * 60000);
    const reply = makeComment(postId, root._id, 1, cursor);
    thread.push(reply);
    lastParentForNesting = reply;

    // Occasionally answer this reply: keep it in the root thread and mention
    // the user being answered so notification generation can identify them.
    if (maxDepth > 1 && F.datatype.boolean(0.25)) {
      cursor = new Date(cursor.getTime() + F.number.int({ min: 1, max: 6 }) * 60000);
      const nested = makeComment(postId, root._id, 2, cursor, lastParentForNesting.authorId);
      thread.push(nested);
    }
  }

  return thread;
}

const allComments = [];
const postsPool = [...POST_IDS];

while (allComments.length < TARGET_COUNT && postsPool.length > 0) {
  // Pick a post to comment on; some posts end up with zero comments simply
  // by not being picked, which is itself a useful test case.
  const idx = F.number.int({ min: 0, max: postsPool.length - 1 });
  const postId = postsPool[idx];
  const postBaseDate = basePostTimestamp();

  // Number of separate root-level threads on this post.
  const threadCount = F.number.int({ min: 1, max: 3 });
  for (let t = 0; t < threadCount; t++) {
    const thread = makeThread(postId, postBaseDate, 2);
    allComments.push(...thread);
    if (allComments.length >= TARGET_COUNT) break;
  }

  // Remove the post sometimes so not every post gets hit repeatedly, but
  // allow revisiting occasionally to build a few "busy" threads.
  if (F.datatype.boolean(0.7)) postsPool.splice(idx, 1);
}

process.stdout.write(JSON.stringify(allComments.slice(0, TARGET_COUNT), null, 2));