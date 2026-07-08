import {LISTS_OVERVIEW_DATASET } from "../lists";
import { normalizeListShape, normalizeNewsShape, normalizeProfileShape } from "@/repositories/shared";
import { PROFILE_DATASET } from "../profiles";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../../features/feeds/repositories/feedDocumentRepository";
import commentsCollection from "../../../docs/mongodb-model/collections/comments.json";
import reactionsCollection from "../../../docs/mongodb-model/collections/reactions.json";
import reportsCollection from "../../../docs/mongodb-model/collections/reports.json";
import listItemsCollection from "../../../docs/mongodb-model/collections/listItems.json";
import notificationsCollection from "../../../docs/mongodb-model/collections/notifications.json";
import profilesCollection from "../../../docs/mongodb-model/collections/profiles.json";
import forumsCollection from "../../../docs/mongodb-model/collections/forums.json";
import listsCollection from "../../../docs/mongodb-model/collections/lists.json";
import forumMembershipsCollection from "../../../docs/mongodb-model/collections/forumMemberships.json";
import followsCollection from "../../../docs/mongodb-model/collections/follows.json";
import userSettingsCollection from "../../../docs/mongodb-model/collections/userSettings.json";

const FORBIDDEN_LEGACY_FIELDS = new Set(["time", "minutesAgo", "postedAt", "newsedAt", "retweets", "replies", "forumOnly", "scope", "author"]);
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
    expect(typeof comment.initials).toBe("string");
  }
  expectStringField(comment, "text", path);
  expectStringField(comment, "newsedAt", path);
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
  if (requireHydratedIdentity) {
    expectStringField(news, "displayName", path);
    expectStringField(news, "handle", path);
    expectStringField(news, "initials", path);
  } else {
    expect(typeof news.displayName).toBe("string");
    expectStringField(news, "handle", path);
    expect(typeof news.initials).toBe("string");
  }
  expectStringField(news, "text", path);
  expectStringField(news, "newsedAt", path);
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

function expectProfileContract(profile, path) {
  [
    "id",
    "displayName",
    "handle",
    "initials",
    "coverImage",
    "coverAlt",
    "bio",
    "location",
    "website",
    "joined",
  ].forEach((field) => {
    expectStringField(profile, field, path);
  });

  expect(isObject(profile.stats)).toBe(true);
  ["following", "followers", "news", "highlights"].forEach((statKey) => {
    expectNumberField(profile.stats, statKey, `${path}.stats`);
  });

  expect(Array.isArray(profile.highlights)).toBe(true);
  expect(Array.isArray(profile.mutualConnections)).toBe(true);
  expect(Array.isArray(profile.recommendedProfiles)).toBe(true);
  expect(Array.isArray(profile.timeline)).toBe(true);

  profile.timeline.forEach((timelineNews, newsIndex) => {
    expectNewsContract(timelineNews, `${path}.timeline[${newsIndex}]`);
  });
}

function expectListContract(list, path) {
  ["id", "routeId", "name", "description", "visibility"].forEach((field) => {
    expectStringField(list, field, path);
  });

  expect(isObject(list.createdBy)).toBe(true);
  expectStringField(list.createdBy, "handle", `${path}.createdBy`);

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

function expectFeedPageContract(page, path) {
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
  test("rechaza campos legacy de news/opinions en la coleccion canonica feeds", () => {
    const canonicalSources = {
      feeds: listFeedDocuments(),
    };

    const violations = Object.entries(canonicalSources).flatMap(([sourceName, sourceValue]) =>
      collectForbiddenFieldViolations(sourceValue, sourceName)
    );

    expect(violations).toEqual([]);
  });

  test("valida contrato canonico de feeds", () => {
    listFeedDocuments().forEach((feed, feedIndex) => {
      const path = `feeds[${feedIndex}]`;
      expectStringField(feed, "_id", path);
      expectStringField(feed, "publicId", path);
      expect(["news", "opinion"]).toContain(feed.type);
      expectStringField(feed, "authorId", path);
      expect(isObject(feed.container)).toBe(true);
      expect(["user", "forum"]).toContain(feed.container.type);
      expectStringField(feed.container, "id", `${path}.container`);
      expectStringField(feed, "text", path);
      expect(isObject(feed.attachments)).toBe(true);
      expect(Array.isArray(feed.attachments.links)).toBe(true);
      expect(Array.isArray(feed.attachments.media)).toBe(true);
      expect(isObject(feed.stats)).toBe(true);
      ["likes", "dislikes", "comments", "reposts", "views"].forEach((statKey) => {
        expectNumberField(feed.stats, statKey, `${path}.stats`);
      });
      expect(isObject(feed.visibility)).toBe(true);
      expect(["published", "draft", "archived", "deleted"]).toContain(feed.status);
      expectStringField(feed, "createdAt", path);
      expectStringField(feed, "updatedAt", path);
      expectStringField(feed, "publishedAt", path);

      
      if (feed.type === "news") {
        expect(feed.visibility.scope).toBe("global");
        expect(isObject(feed.newsData)).toBe(true);
        expect(Array.isArray(feed.newsData.pages)).toBe(true);
        feed.newsData.pages.forEach((page, pageIndex) => {
          expectFeedPageContract(page, `${path}.newsData.pages[${pageIndex}]`);
        });
        expect(feed.opinionData).toBeNull();
      } else {
        expect(["followers", "forum"]).toContain(feed.visibility.scope);
        expect(feed.newsData).toBeNull();
        expect(isObject(feed.opinionData)).toBe(true);
        if (Array.isArray(feed.opinionData.pages)) {
          feed.opinionData.pages.forEach((page, pageIndex) => {
            expectFeedPageContract(page, `${path}.opinionData.pages[${pageIndex}]`);
          });
        }
        if (feed.visibility.scope === "followers") {
          expect(feed.container.type).toBe("user");
        }
        if (feed.visibility.scope === "forum") {
          expect(feed.container.type).toBe("forum");
        }
      }
    });
  });

  test("valida relaciones de colecciones dependientes contra feeds", () => {
    const feedIds = new Set(listFeedDocuments().map((feed) => feed._id));
    const profileIds = new Set(profilesCollection.map((profile) => profile._id));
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
      expect(feedIds.has(comment.feedId)).toBe(true);
      expect(profileIds.has(comment.authorId)).toBe(true);
      if (comment.parentComment !== null) {
        expect(commentIds.has(comment.parentComment)).toBe(true);
      }
      expect(typeof comment.newsedAt).toBe("undefined");
      expectStringField(comment, "createdAt", `comments[${index}]`);
      expectStringField(comment, "updatedAt", `comments[${index}]`);
    });

    reactionsCollection.forEach((reaction) => {
      expect(feedIds.has(reaction.feedId)).toBe(true);
      expect(profileIds.has(reaction.userId)).toBe(true);
    });

    reportsCollection.forEach((report) => {
      expect(feedIds.has(report.feedId)).toBe(true);
      expect(profileIds.has(report.userId)).toBe(true);
    });

    listItemsCollection.forEach((item) => {
      expect(listIds.has(item.listId)).toBe(true);
      expect(feedIds.has(item.feedId)).toBe(true);
      expect(profileIds.has(item.addedByUserId)).toBe(true);
    });

    notificationsCollection.forEach((notification) => {
      expect(profileIds.has(notification.recipientId)).toBe(true);
      if (notification.actorId !== null) {
        expect(profileIds.has(notification.actorId)).toBe(true);
      }
      if (notification.source?.feedId) {
        expect(notification.source.kind).not.toBe("news");
        expect(notification.source.kind).not.toBe("opinion");
        expect(feedIds.has(notification.source.feedId)).toBe(true);
      }
      if (notification.source?.commentId) {
        expect(commentIds.has(notification.source.commentId)).toBe(true);
      }
      if (notification.source?.replyId) {
        expect(commentIds.has(notification.source.replyId)).toBe(true);
      }
    });

    forumsCollection.forEach((forum) => {
      expect(profileIds.has(forum.createdByUserId)).toBe(true);
    });

    listsCollection.forEach((list) => {
      expect(profileIds.has(list.createdByUserId)).toBe(true);
    });

    forumMembershipsCollection.forEach((membership) => {
      expect(forumIds.has(membership.forumId)).toBe(true);
      expect(profileIds.has(membership.userId)).toBe(true);
    });

    followsCollection.forEach((follow) => {
      expect(profileIds.has(follow.followerId)).toBe(true);
      expect(profileIds.has(follow.followingId)).toBe(true);
    });

    userSettingsCollection.forEach((settings) => {
      expect(profileIds.has(settings.userId)).toBe(true);
    });
  });

  test("valida contrato de media simulada y perfiles sin avatarColor", () => {
    const mediaBackedCollections = {
      feeds: listFeedDocuments(),
      comments: commentsCollection,
      forums: forumsCollection,
      profiles: profilesCollection,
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

    profilesCollection.forEach((profile) => {
      expect(typeof profile.avatarColor).toBe("undefined");
    });
  });

  test("valida contrato normalizado de perfiles", () => {
    const profiles = Object.entries(PROFILE_DATASET);
    expect(profiles.length).toBeGreaterThan(0);
    profiles.forEach(([handle, profile]) => {
      const normalized = normalizeProfileShape(profile);
      expectProfileContract(normalized, `profiles.${handle}`);
    });
  });

  test("valida contrato normalizado de news y comentarios", () => {
    const newsFeed = listFeedDocuments().filter((feed) => feed.type === "news");
    expect(newsFeed.length).toBeGreaterThan(0);
    newsFeed.forEach((feed, newsIndex) => {
      const normalized = normalizeNewsShape(adaptFeedDocumentToUiEntity(feed));
      expectNewsContract(normalized, `news[${newsIndex}]`);
    });
  });

  test("valida contrato normalizado de listas", () => {
    expect(LISTS_OVERVIEW_DATASET.length).toBeGreaterThan(0);
    LISTS_OVERVIEW_DATASET.forEach((list, listIndex) => {
      const normalized = normalizeListShape(list);
      expectListContract(normalized, `lists[${listIndex}]`);
    });
  });
});
