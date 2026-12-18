import fs from 'node:fs';
import path from 'node:path';

function readJson(p) {
  let b = fs.readFileSync(p);
  let s;
  if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) s = b.toString('utf16le').replace(/^\uFEFF/, '');
  else if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) { const sw = Buffer.allocUnsafe(b.length - 2); for (let i = 2; i < b.length; i += 2) { sw[i - 2] = b[i + 1]; sw[i - 1] = b[i]; } s = sw.toString('utf16le'); }
  else s = b.toString('utf8').replace(/^\uFEFF/, '');
  return JSON.parse(s);
}
function idVal(v) { if (v && typeof v === 'object' && ('$oid' in v)) return v.$oid; return v; }
function sid(v) { return v == null ? null : String(idVal(v)); }

const dir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(process.cwd(), 'collections');
const names = ['users','forums','posts','post_comments','post_interactions','user_lists','list_posts','saved_lists','follows','forum_memberships','notifications','reports','trends','user_settings','credentials'];
const data = {};
for (const n of names) {
  const p = path.join(dir, n + '.json');
  data[n] = fs.existsSync(p) ? readJson(p) : [];
}

const userIds = new Set(data.users.map((x) => sid(x._id)).filter(Boolean));
const forumIds = new Set(data.forums.map((x) => sid(x._id)).filter(Boolean));
const postIds = new Set(data.posts.map((x) => sid(x._id)).filter(Boolean));
const commentIds = new Set(data.post_comments.map((x) => sid(x._id)).filter(Boolean));
const listIds = new Set(data.user_lists.map((x) => sid(x._id)).filter(Boolean));

const checks = [];
function add(label, arr, fieldFn, okFn) {
  let unresolved = 0;
  const examples = [];
  for (const item of arr) {
    const v = fieldFn(item);
    if (!okFn(v, item)) {
      unresolved++;
      if (examples.length < 3) examples.push({ _id: sid(item._id), ref: sid(v) });
    }
  }
  checks.push({ relation: label, total: arr.length, unresolved, examples });
}

add('users._id present', data.users, (x)=>x._id, (v)=>sid(v)!=null);
add('forums._id present', data.forums, (x)=>x._id, (v)=>sid(v)!=null);
add('forums.createdByUserId -> users._id (if present)', data.forums, (x)=>x.createdByUserId, (v,item)=> ('createdByUserId' in item ? userIds.has(sid(v)) : true));
add('posts.authorId -> users._id', data.posts, (x)=>x.authorId, (v)=>userIds.has(sid(v)));
add('posts.container.id -> users|forums by type', data.posts, (x)=>x.container && x.container.id, (v,item)=>{
  const t = item.container && item.container.type;
  if (t === 'user') return userIds.has(sid(v));
  if (t === 'forum') return forumIds.has(sid(v));
  return false;
});
add('post_comments.postId -> posts._id', data.post_comments, (x)=>x.postId, (v)=>postIds.has(sid(v)));
add('post_comments.authorId -> users._id', data.post_comments, (x)=>x.authorId, (v)=>userIds.has(sid(v)));
add('post_comments.parentComment -> post_comments._id|null', data.post_comments, (x)=>x.parentComment, (v)=> v==null || commentIds.has(sid(v)));
add('post_interactions.postId -> posts._id', data.post_interactions, (x)=>x.postId, (v)=>postIds.has(sid(v)));
add('post_interactions.userId -> users._id', data.post_interactions, (x)=>x.userId, (v)=>userIds.has(sid(v)));
add('user_lists.createdByUserId -> users._id', data.user_lists, (x)=>x.createdByUserId, (v)=>userIds.has(sid(v)));
add('list_posts.listId -> user_lists._id', data.list_posts, (x)=>x.listId, (v)=>listIds.has(sid(v)));
add('list_posts.postId -> posts._id', data.list_posts, (x)=>x.postId, (v)=>postIds.has(sid(v)));
add('list_posts.addedByUserId -> users._id', data.list_posts, (x)=>x.addedByUserId, (v)=>userIds.has(sid(v)));
add('saved_lists.userId -> users._id', data.saved_lists, (x)=>x.userId, (v)=>userIds.has(sid(v)));
add('saved_lists.listId -> user_lists._id', data.saved_lists, (x)=>x.listId, (v)=>listIds.has(sid(v)));
add('follows.followerId -> users._id', data.follows, (x)=>x.followerId, (v)=>userIds.has(sid(v)));
add('follows.followedId -> users._id', data.follows, (x)=>x.followedId, (v)=>userIds.has(sid(v)));
add('forum_memberships.userId -> users._id', data.forum_memberships, (x)=>x.userId, (v)=>userIds.has(sid(v)));
add('forum_memberships.forumId -> forums._id', data.forum_memberships, (x)=>x.forumId, (v)=>forumIds.has(sid(v)));
add('notifications.recipientId -> users._id', data.notifications, (x)=>x.recipientId, (v)=>userIds.has(sid(v)));
add('notifications.actorId -> users._id|null', data.notifications, (x)=>x.actorId, (v)=> v==null || userIds.has(sid(v)));
add('notifications.source.postId -> posts._id (when present)', data.notifications, (x)=>x.source && x.source.postId, (v,item)=> {
  if(!(item.source && ('postId' in item.source))) return true; return postIds.has(sid(v));
});
add('notifications.source.commentId -> post_comments._id (when present)', data.notifications, (x)=>x.source && x.source.commentId, (v,item)=> {
  if(!(item.source && ('commentId' in item.source))) return true; return commentIds.has(sid(v));
});
add('notifications.source.replyId -> post_comments._id (when present)', data.notifications, (x)=>x.source && x.source.replyId, (v,item)=> {
  if(!(item.source && ('replyId' in item.source))) return true; return commentIds.has(sid(v));
});
const postsById = new Map(data.posts.map((post) => [sid(post._id), post]));
const commentsById = new Map(data.post_comments.map((comment) => [sid(comment._id), comment]));
const userIdByHandle = new Map(
  data.users
    .filter((user) => user._id && user.handle)
    .map((user) => [String(user.handle).replace(/^@/, '').toLowerCase(), sid(user._id)]),
);
function getCommentThreadRoot(comment) {
  let current = comment;
  const visited = new Set();
  while (current?.parentComment) {
    const currentId = sid(current._id);
    if (visited.has(currentId)) return null;
    visited.add(currentId);
    const parent = commentsById.get(sid(current.parentComment));
    if (!parent || sid(parent.postId) !== sid(comment.postId)) return null;
    current = parent;
  }
  return current ?? null;
}
function isCommentInThread(reply, threadCommentId) {
  let current = reply;
  const visited = new Set();
  while (current) {
    if (sid(current._id) === threadCommentId) return true;
    const currentId = sid(current._id);
    if (visited.has(currentId) || !current.parentComment) return false;
    visited.add(currentId);
    current = commentsById.get(sid(current.parentComment));
  }
  return false;
}
const authorsByThreadRoot = new Map();
for (const comment of data.post_comments) {
  const root = getCommentThreadRoot(comment);
  if (!root) continue;
  const rootId = sid(root._id);
  if (!authorsByThreadRoot.has(rootId)) authorsByThreadRoot.set(rootId, new Set());
  authorsByThreadRoot.get(rootId).add(sid(comment.authorId));
}
const activeMembers = new Set(
  data.forum_memberships
    .filter((membership) => membership.status === 'active')
    .map((membership) => `${sid(membership.forumId)}|${sid(membership.userId)}`),
);
add('notifications.source.postId -> published post', data.notifications, (notification) => notification, (notification) => {
  const post = postsById.get(sid(notification.source && notification.source.postId));
  return Boolean(post && (!post.status || post.status === 'published'));
});
add('notifications.actorId -> active user (required)', data.notifications, (notification) => notification.actorId, (actorId) => {
  const user = data.users.find((candidate) => sid(candidate._id) === sid(actorId));
  return Boolean(actorId && user && user.isActive !== false);
});
add('notifications.recipientId -> active user (required)', data.notifications, (notification) => notification.recipientId, (recipientId) => {
  const user = data.users.find((candidate) => sid(candidate._id) === sid(recipientId));
  return Boolean(recipientId && user && user.isActive !== false);
});
add('notifications.actorId != recipientId', data.notifications, (notification) => notification, (notification) => (
  sid(notification.actorId) !== sid(notification.recipientId)
));
add('reply notifications match the parent and reply authors', data.notifications.filter((notification) => notification.type === 'replies'), (notification) => notification, (notification) => {
  const parent = commentsById.get(sid(notification.source && notification.source.commentId));
  const reply = commentsById.get(sid(notification.source && notification.source.replyId));
  const post = postsById.get(sid(notification.source && notification.source.postId));
  if (!parent || !reply || !post) return false;
  const replyRoot = getCommentThreadRoot(reply);
  if (!replyRoot || !isCommentInThread(reply, sid(parent._id))) return false;
  if (sid(parent.postId) !== sid(post._id) || sid(reply.postId) !== sid(post._id)) return false;
  const leadingMention = String(reply.text || '').match(/^\s*@([A-Za-z0-9_]+)/);
  const mentionedUserId = leadingMention ? userIdByHandle.get(leadingMention[1].toLowerCase()) : null;
  const threadAuthors = authorsByThreadRoot.get(sid(replyRoot._id));
  const expectedRecipient = mentionedUserId && threadAuthors?.has(mentionedUserId)
    ? mentionedUserId
    : sid(parent.authorId);
  return sid(notification.recipientId) === expectedRecipient
    && sid(notification.actorId) === sid(reply.authorId);
});
add('non-reply notification actor matches post author', data.notifications.filter((notification) => notification.type !== 'replies'), (notification) => notification, (notification) => {
  const post = postsById.get(sid(notification.source && notification.source.postId));
  return Boolean(post && sid(notification.actorId) === sid(post.authorId));
});
add('forum notification recipient is an active member', data.notifications.filter((notification) => notification.type === 'forums'), (notification) => notification, (notification) => {
  const post = postsById.get(sid(notification.source && notification.source.postId));
  if (!post || !post.container || post.container.type !== 'forum') return false;
  return activeMembers.has(`${sid(post.container.id)}|${sid(notification.recipientId)}`);
});
// data rules documented in collections/DATA_GUIDE.md
const activeUserIds = new Set(data.users.filter((u) => u.isActive !== false).map((u) => sid(u._id)));
const handleCounts = new Map();
for (const u of data.users) {
  const h = String(u.handle || '').replace(/^@+/, '').toLowerCase();
  if (h) handleCounts.set(h, (handleCounts.get(h) || 0) + 1);
}
add('users.handle is unique (case-insensitive)', data.users, (x)=>x.handle, (v)=> !v || handleCounts.get(String(v).replace(/^@+/, '').toLowerCase()) === 1);
add('post_comments.parentComment -> a comment of the SAME post', data.post_comments, (x)=>x.parentComment, (v,item)=> v==null || sid(commentsById.get(sid(v))?.postId) === sid(item.postId));
add('forum posts -> author is an active member and an active user', data.posts.filter((p)=>p.container && p.container.type==='forum'), (x)=>x.authorId, (v,item)=> activeMembers.has(`${sid(item.container.id)}|${sid(v)}`) && activeUserIds.has(sid(v)));
add('trends.voices -> real user handles', data.trends, (x)=>x.voices, (v)=> !Array.isArray(v) || v.every((h)=>userIdByHandle.has(String(h).replace(/^@+/, '').toLowerCase())));
// reports: handle observed schema (userId/postId/commentId) and possible targetType/targetId forms
add('reports.userId|reporterId -> users._id (when present)', data.reports, (x)=>x.userId ?? x.reporterId, (v,item)=> ('userId' in item || 'reporterId' in item) ? userIds.has(sid(v)) : true);
add('reports.postId -> posts._id (when present)', data.reports, (x)=>x.postId, (v,item)=> ('postId' in item ? postIds.has(sid(v)) : true));
add('reports.commentId -> post_comments._id (when present)', data.reports, (x)=>x.commentId, (v,item)=> ('commentId' in item ? commentIds.has(sid(v)) : true));
add('reports.reportedUserId -> users._id (when present)', data.reports, (x)=>x.reportedUserId, (v,item)=> ('reportedUserId' in item ? userIds.has(sid(v)) : true));
add('reports.forumId -> forums._id (when present)', data.reports, (x)=>x.forumId, (v,item)=> ('forumId' in item ? forumIds.has(sid(v)) : true));
add('reports.target post/comment/user/forum by targetType/targetId (if present)', data.reports, (x)=>x, (item)=>{
  if(!('targetType' in item) && !('targetId' in item)) return true;
  const t = item.targetType; const tid = sid(item.targetId);
  if(t==='post') return postIds.has(tid);
  if(t==='comment') return commentIds.has(tid);
  if(t==='user' || t==='profile') return userIds.has(tid);
  if(t==='forum') return forumIds.has(tid);
  return false;
});
add('user_settings.userId -> users._id', data.user_settings, (x)=>x.userId, (v)=>userIds.has(sid(v)));
add('credentials.userId -> users._id (if present)', data.credentials, (x)=>x.userId, (v,item)=> ('userId' in item ? userIds.has(sid(v)) : true));
add('trends._id present', data.trends, (x)=>x._id, (v)=>sid(v)!=null);

let hasUnresolved = false;
for(const c of checks){
  const status = c.unresolved ? 'FAIL' : 'OK';
  if(c.unresolved) hasUnresolved = true;
  console.log(`${status}\t${c.relation}\t${c.unresolved}/${c.total}`);
  if(c.unresolved){
    for(const ex of c.examples) console.log(`  example: ${JSON.stringify(ex)}`);
  }
}
process.exit(hasUnresolved ? 1 : 0);
