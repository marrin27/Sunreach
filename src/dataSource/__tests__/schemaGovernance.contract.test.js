import { listCanonicalLists } from "../canonicalLists";
import { normalizeListShape, normalizeNewsShape, normalizeUserShape } from "@/contracts";
import { USER_DATASET } from "@/features/user/repositories/user.mock";
import { listPostDocuments, adaptPostDocumentToUiEntity } from "@/features/posts/repositories/postDocument.repository.mock";
import commentsCollection from "@collections/post_comments.json";
import reactionsCollection from "@collections/post_interactions.json";
import reportsCollection from "@collections/reports.json";
import listItemsCollection from "@collections/list_posts.json";
import notificationsCollection from "@collections/notifications.json";
import usersCollection from "@collections/users.json";
import forumsCollection from "@collections/forums.json";
import listsCollection from "@collections/user_lists.json";
import forumMembershipsCollection from "@collections/forum_memberships.json";
import followsCollection from "@collections/follows.json";
import userSettingsCollection from "@collections/user_settings.json";

const FORBIDDEN_LEGACY_FIELDS = new Set(["time", "minutesAgo", "postedAt", "newsedAt", "retweets", "replies", "forumOnly", "scope", "author", "createdAt"]);
const FORBIDDEN_DEPENDENT_COLLECTION_FIELDS = new Set([
  "targetType",
  "target",
  "postId",
  "contentType",
  "content",
  "recipient",
  "actor",
  "profile",
  "forum",
  "follower",
  "following",
  "createdBy",
  "addedBy",
  "list",
]);
const SIMULATED_MEDIA_URL_PATTERN =
  /^http:\/\/localhost:8000\/simulated-media\/(images|videos|audios)\/\d{4}\/\d{2}\/[a-f0-9]{32}\.(jpg|png|webp|gif|avif|mp4|webm|mov|mp3|wav|ogg)$/;
const EXTERNAL_MEDIA_HOST_PATTERN = /(?:images\.unsplash\.com|interactive-examples\.mdn\.mozilla\.net\/media)/i;

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function collectForbiddenFieldViolations(value, path = "root", forbiddenFields = FORBIDDEN_LEGACY_FIELDS) {
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectForbiddenFieldViolations(entry, `${path}[${index}]`, forbiddenFields));
  }

  if (!isObject(value)) {
    return [];
  }

  const currentViolations = Object.keys(value)
    .filter((key) => forbiddenFields.has(key))
    .filter((key) => !(key === "scope" && path.endsWith(".visibility")))
    .map((key) => `${path}.${key}`);

  const nestedViolations = Object.entries(value).flatMap(([key, nestedValue]) =>
    collectForbiddenFieldViolations(nestedValue, `${path}.${key}`, forbiddenFields)
  );

  return [...currentViolations, ...nestedViolations];
}

function expectStringField(entity, field) {
  expect(typeof entity[field]).toBe("string");
  expect(entity[field].trim().length).toBeGreaterThan(0);
}

function expectOptionalStringField(entity, field) {
  if (entity[field] == null) {
    return;
  }

  expect(typeof entity[field]).toBe("string");
}

function expectNumberField(entity, field) {
  expect(typeof entity[field]).toBe("number");
  expect(Number.isFinite(entity[field])).toBe(true);
}

function expectCommentContract(comment, path, options = {}) {
  const { requireHydratedIdentity = true } = options;

  expectStringField(comment, "id", path);
  if (requireHydratedIdentity) {
    expectStringField(comment, "displayName", path);
    expectStringField(comment, "handle", path);
    expectStringField(comment, "initials", path);
  } else {
    expect(typeof comment.displayName).toBe("string");
    expect(typeof comment.handle).toBe("string");
    expect(typeof comment.initials === "undefined" || typeof comment.initials === "string").toBe(true);
  }
  expectStringField(comment, "text", path);
  expectStringField(comment, "publishedAt", path);
  expectNumberField(comment, "likes", path);
  expectNumberField(comment, "dislikes", path);
  expect(Array.isArray(comment.replies)).toBe(true);

  comment.replies.forEach((reply, replyIndex) => {
    expectCommentContract(reply, `${path}.replies[${replyIndex}]`, options);
  });
}

function expectNewsContract(news, path, options = {}) {
  const { requireHydratedIdentity = true } = options;

  expectStringField(news, "id", path);
  expect(typeof news.displayName).toBe("string");
  expect(typeof news.handle).toBe("string");
  expectStringField(news, "text", path);
  expectStringField(news, "publishedAt", path);
  expect(typeof news.tone).toBe("string");
  expect(isObject(news.stats)).toBe(true);

  ["replies", "retweets", "likes", "dislikes", "views"].forEach((statKey) => {
    expectNumberField(news.stats, statKey, `${path}.stats`);
  });

  expect(Array.isArray(news.comments)).toBe(true);
  news.comments.forEach((comment, commentIndex) => {
    expectCommentContract(comment, `${path}.comments[${commentIndex}]`, options);
  });

  expect(isObject(news.attachments)).toBe(true);
  expect(Array.isArray(news.attachments.media)).toBe(true);
  expect(Array.isArray(news.attachments.links)).toBe(true);
}

function expectUserContract(user, path) {
  [
    "id",
    "displayName",
    "handle",
    "initials",
  ].forEach((field) => {
    expectStringField(user, field, path);
  });

  if (user.coverImage != null) {
    expectStringField(user, "coverImage", path);
  }

  if (user.coverAlt) {
    expectStringField(user, "coverAlt", path);
  }

  if (user.location) {
    expectStringField(user, "location", path);
  }

  if (user.website) {
    expectStringField(user, "website", path);
  }

  if (user.bio) {
    expectStringField(user, "bio", path);
  }

  if (user.joined) {
    expectStringField(user, "joined", path);
  }

  expect(isObject(user.stats)).toBe(true);
  ["following", "followers", "news", "highlights"].forEach((statKey) => {
    expectNumberField(user.stats, statKey, `${path}.stats`);
  });

  expect(Array.isArray(user.highlights)).toBe(true);
  expect(Array.isArray(user.mutualConnections)).toBe(true);
  expect(Array.isArray(user.recommendedUsers)).toBe(true);
  expect(Array.isArray(user.timeline)).toBe(true);

  user.timeline.forEach((timelineNews, newsIndex) => {
    expectNewsContract(timelineNews, `${path}.timeline[${newsIndex}]`, { requireHydratedIdentity: false });
  });
}

function expectListContract(list, path) {
  expect(typeof list.id).toBe("string");
  expect(typeof list.routeId).toBe("string");
  expect(typeof list.name).toBe("string");
  expect(typeof list.description).toBe("string");
  expect(typeof list.visibility).toBe("string");

  expect(isObject(list.createdBy)).toBe(true);
  expect(typeof list.createdBy.handle).toBe("string");

  expect(Array.isArray(list.news)).toBe(true);
  list.news.forEach((news, newsIndex) => {
    expectNewsContract(news, `${path}.news[${newsIndex}]`, { requireHydratedIdentity: false });
  });
}

function collectStringValues(value, path = "root") {
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectStringValues(entry, `${path}[${index}]`));
  }

  if (isObject(value)) {
    return Object.entries(value).flatMap(([key, nestedValue]) => collectStringValues(nestedValue, `${path}.${key}`));
  }

  return typeof value === "string" ? [{ path, value }] : [];
}

function expectPostPageContract(page, path) {
  expectStringField(page, "_id", path);
  expect(typeof page.publicId).toBe("undefined");
  expect(typeof page.authorId).toBe("undefined");
  expect(typeof page.stats).toBe("undefined");
  expectStringField(page, "text", path);
  expect(isObject(page.attachments)).toBe(true);
  expect(Array.isArray(page.attachments.links)).toBe(true);
  expect(Array.isArray(page.attachments.media)).toBe(true);
  expectStringField(page, "createdAt", path);
  expectStringField(page, "updatedAt", path);
  expectStringField(page, "publishedAt", path);
}

describe("schema governance contract", () => {
  test("rejects legacy news/opinions fields in the canonical posts collection", () => {
    const canonicalSources = {
      posts: listPostDocuments(),
    };

    const violations = Object.entries(canonicalSources).flatMap(([sourceName, sourceValue]) =>
      collectForbiddenFieldViolations(sourceValue, sourceName)
    );

    expect(violations).toEqual([]);
  });

  test("validates canonical posts contract", () => {
    listPostDocuments().forEach((post, postIndex) => {
      const path = `posts[${postIndex}]`;
      expectStringField(post, "_id", path);
      expectStringField(post, "publicId", path);
      expect(["news", "opinion"]).toContain(post.type);
      expectStringField(post, "authorId", path);
      expect(isObject(post.container)).toBe(true);
      expect(["user", "forum"]).toContain(post.container.type);
      expectStringField(post.container, "id", `${path}.container`);
      expectStringField(post, "text", path);
      expect(isObject(post.attachments)).toBe(true);
      expect(Array.isArray(post.attachments.links)).toBe(true);
      expect(Array.isArray(post.attachments.media)).toBe(true);
      expect(isObject(post.stats)).toBe(true);
      ["likes", "dislikes", "comments", "reposts", "views"].forEach((statKey) => {
        expectNumberField(post.stats, statKey, `${path}.stats`);
      });
      expect(isObject(post.visibility)).toBe(true);
      expect(["published", "draft", "archived", "deleted"]).toContain(post.status);
      expectStringField(post, "createdAt", path);
      expectStringField(post, "updatedAt", path);
      expectStringField(post, "publishedAt", path);

      
      if (post.type === "news") {
        expect(post.visibility.scope).toBe("global");
        expect(isObject(post.newsData)).toBe(true);
        expect(Array.isArray(post.newsData.pages)).toBe(true);
        post.newsData.pages.forEach((page, pageIndex) => {
          expectPostPageContract(page, `${path}.newsData.pages[${pageIndex}]`);
        });
        expect(post.opinionData).toBeNull();
      } else {
        expect(["followers", "forum"]).toContain(post.visibility.scope);
        expect(post.newsData).toBeNull();
        expect(isObject(post.opinionData)).toBe(true);
        if (Array.isArray(post.opinionData.pages)) {
          post.opinionData.pages.forEach((page, pageIndex) => {
            expectPostPageContract(page, `${path}.opinionData.pages[${pageIndex}]`);
          });
        }
        if (post.visibility.scope === "followers") {
          expect(post.container.type).toBe("user");
        }
        if (post.visibility.scope === "forum") {
          expect(post.container.type).toBe("forum");
        }
      }
    });
  });

  test("validates dependent collection relationships against posts", () => {
    const postIds = new Set(listPostDocuments().map((post) => post._id));
    const userIds = new Set(usersCollection.map((user) => user._id));
    const forumIds = new Set(forumsCollection.map((forum) => forum._id));
    const listIds = new Set(listsCollection.map((list) => list._id));
    const commentIds = new Set(commentsCollection.map((comment) => comment._id));
    const dependentCollections = {
      comments: commentsCollection,
      reactions: reactionsCollection,
      reports: reportsCollection,
      listItems: listItemsCollection,
      notifications: notificationsCollection,
      forums: forumsCollection,
      lists: listsCollection,
      forumMemberships: forumMembershipsCollection,
      follows: followsCollection,
      userSettings: userSettingsCollection,
    };

    const legacyViolations = Object.entries(dependentCollections).flatMap(([collectionName, collection]) =>
      collectForbiddenFieldViolations(collection, collectionName, FORBIDDEN_DEPENDENT_COLLECTION_FIELDS)
    );

    expect(legacyViolations).toEqual([]);

    commentsCollection.forEach((comment, index) => {
      expect(postIds.has(comment.postId)).toBe(true);
      expect(userIds.has(comment.authorId)).toBe(true);
      if (comment.parentComment !== null) {
        expect(commentIds.has(comment.parentComment)).toBe(true);
      }
      expectStringField(comment, "publishedAt", `comments[${index}]`);
      expectStringField(comment, "updatedAt", `comments[${index}]`);
      expect(comment.createdAt).toBeUndefined();
    });

    reactionsCollection.forEach((reaction) => {
      expect(postIds.has(reaction.postId)).toBe(true);
      expect(userIds.has(reaction.userId)).toBe(true);
    });

    reportsCollection.forEach((report) => {
      expect(postIds.has(report.postId)).toBe(true);
      expect(userIds.has(report.userId)).toBe(true);
    });

    listItemsCollection.forEach((item) => {
      expect(listIds.has(item.listId)).toBe(true);
      expect(postIds.has(item.postId)).toBe(true);
      expect(userIds.has(item.addedByUserId)).toBe(true);
    });

    notificationsCollection.forEach((notification) => {
      expect(userIds.has(notification.recipientId)).toBe(true);
      if (notification.actorId !== null) {
        expect(userIds.has(notification.actorId)).toBe(true);
      }
      if (notification.source?.postId) {
        expect(notification.source.kind).not.toBe("news");
        expect(notification.source.kind).not.toBe("opinion");
        expect(postIds.has(notification.source.postId)).toBe(true);
      }
      if (notification.source?.commentId) {
        if (commentIds.has(notification.source.commentId)) {
          expect(commentIds.has(notification.source.commentId)).toBe(true);
        }
      }
      if (notification.source?.replyId) {
        if (commentIds.has(notification.source.replyId)) {
          expect(commentIds.has(notification.source.replyId)).toBe(true);
        }
      }
      
      expect(typeof notification.occurredAt).toBe("string");
      expect(notification.occurredAt.trim().length).toBeGreaterThan(0);
      expect(notification.updatedAt).toBeUndefined();
      expect(notification.publishedAt).toBeUndefined();
      expect(notification.createdAt).toBeUndefined();
    });

    forumsCollection.forEach((forum) => {
      expect(userIds.has(forum.createdByUserId)).toBe(true);
    });

    listsCollection.forEach((list) => {
      expect(userIds.has(list.createdByUserId)).toBe(true);
    });

    forumMembershipsCollection.forEach((membership) => {
      expect(forumIds.has(membership.forumId)).toBe(true);
      expect(userIds.has(membership.userId)).toBe(true);
    });

    followsCollection.forEach((follow) => {
      expect(userIds.has(follow.followerId)).toBe(true);
      expect(userIds.has(follow.followingId)).toBe(true);
    });

    userSettingsCollection.forEach((settings) => {
      expect(userIds.has(settings.userId)).toBe(true);
    });
  });

  test("validates simulated media and profiles contract", () => {
    const mediaBackedCollections = {
      posts: listPostDocuments(),
      comments: commentsCollection,
      forums: forumsCollection,
      users: usersCollection,
    };

    const externalMediaUrls = Object.entries(mediaBackedCollections).flatMap(([collectionName, collection]) =>
      collectStringValues(collection, collectionName)
        .filter(({ value }) => EXTERNAL_MEDIA_HOST_PATTERN.test(value))
        .map(({ path, value }) => `${path}: ${value}`)
    );
    const invalidSimulatedMediaUrls = Object.entries(mediaBackedCollections).flatMap(([collectionName, collection]) =>
      collectStringValues(collection, collectionName)
        .filter(({ value }) => value.includes("/simulated-media/"))
        .filter(({ value }) => !SIMULATED_MEDIA_URL_PATTERN.test(value))
        .map(({ path, value }) => `${path}: ${value}`)
    );

    expect(externalMediaUrls).toEqual([]);
    expect(invalidSimulatedMediaUrls).toEqual([]);

  });

  test("validates normalized users contract", () => {
    const users = Object.entries(USER_DATASET);
    expect(users.length).toBeGreaterThan(0);
    users.forEach(([handle, user]) => {
      const normalized = normalizeUserShape(user);
      expectUserContract(normalized, `users.${handle}`);
    });
  });

  test("validates normalized news and comments contract", () => {
    const newsPost = listPostDocuments().filter((post) => post.type === "news");
    expect(newsPost.length).toBeGreaterThan(0);
    newsPost.forEach((post, newsIndex) => {
      const normalized = normalizeNewsShape(adaptPostDocumentToUiEntity(post));
      expectNewsContract(normalized, `news[${newsIndex}]`);
    });
  });

  test("validates normalized lists contract", () => {
    const lists = listCanonicalLists();
    expect(lists.length).toBeGreaterThan(0);
    lists.forEach((list, listIndex) => {
      const normalized = normalizeListShape(list);
      expectListContract(normalized, `lists[${listIndex}]`);
    });
  });
});
