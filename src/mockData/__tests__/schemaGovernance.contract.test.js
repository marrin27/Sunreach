import { LISTS_FEATURED_SOURCES_DATASET, LISTS_OVERVIEW_DATASET } from "../lists";
import { normalizeListShape, normalizeNewsShape, normalizeProfileShape } from "../../repositories/shared/normalizers";
import { PROFILE_DATASET } from "../profiles";
import { listFeedDocuments, adaptFeedDocumentToUiEntity } from "../../features/feeds/repositories/feedDocumentRepository";

const FORBIDDEN_LEGACY_FIELDS = new Set(["time", "minutesAgo", "postedAt", "newsedAt", "retweets", "replies", "forumOnly", "scope", "author"]);

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function collectForbiddenFieldViolations(value, path = "root") {
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectForbiddenFieldViolations(entry, `${path}[${index}]`));
  }

  if (!isObject(value)) {
    return [];
  }

  const currentViolations = Object.keys(value)
    .filter((key) => FORBIDDEN_LEGACY_FIELDS.has(key))
    .filter((key) => !(key === "scope" && path.endsWith(".visibility")))
    .map((key) => `${path}.${key}`);

  const nestedViolations = Object.entries(value).flatMap(([key, nestedValue]) =>
    collectForbiddenFieldViolations(nestedValue, `${path}.${key}`)
  );

  return [...currentViolations, ...nestedViolations];
}

function expectStringField(entity, field, path) {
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

  test("valida contrato normalizado de perfiles", () => {
    Object.entries(PROFILE_DATASET).forEach(([handle, profile]) => {
      const normalized = normalizeProfileShape(profile);
      expectProfileContract(normalized, `profiles.${handle}`);
    });
  });

  test("valida contrato normalizado de news y comentarios", () => {
    listFeedDocuments().filter((feed) => feed.type === "news").forEach((feed, newsIndex) => {
      const normalized = normalizeNewsShape(adaptFeedDocumentToUiEntity(feed));
      expectNewsContract(normalized, `news[${newsIndex}]`);
    });
  });

  test("valida contrato normalizado de listas", () => {
    LISTS_OVERVIEW_DATASET.forEach((list, listIndex) => {
      const normalized = normalizeListShape(list);
      expectListContract(normalized, `lists[${listIndex}]`);
    });
  });
});
