import { LISTS_FEATURED_SOURCES_DATASET, LISTS_OVERVIEW_DATASET } from "../lists";
import { normalizeListShape, normalizeNewsShape, normalizeProfileShape } from "../../repositories/utils/normalizers";
import { PROFILE_DATASET } from "../profiles";
import { NEWS_DATASET } from "../feed/news";

const FORBIDDEN_LEGACY_FIELDS = new Set(["time", "createdAt", "minutesAgo"]);

function isObject(value) {
  return value && typeof value === "object" && !Array.isArray(value);
}

function collectLegacyFieldViolations(value, path = "root") {
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectLegacyFieldViolations(entry, `${path}[${index}]`));
  }

  if (!isObject(value)) {
    return [];
  }

  const currentViolations = Object.keys(value)
    .filter((key) => FORBIDDEN_LEGACY_FIELDS.has(key))
    .map((key) => `${path}.${key}`);

  const nestedViolations = Object.entries(value).flatMap(([key, nestedValue]) =>
    collectLegacyFieldViolations(nestedValue, `${path}.${key}`)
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
  expect(comment.postedAt).toBe(comment.newsedAt);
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
  expect(news.postedAt).toBe(news.newsedAt);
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

describe("schema governance contract", () => {
  test("rechaza campos legacy en datasets canónicos", () => {
    const canonicalSources = {
      profiles: PROFILE_DATASET,
      news: NEWS_DATASET,
      listsOverview: LISTS_OVERVIEW_DATASET,
      listsFeaturedSources: LISTS_FEATURED_SOURCES_DATASET,
    };

    const violations = Object.entries(canonicalSources).flatMap(([sourceName, sourceValue]) =>
      collectLegacyFieldViolations(sourceValue, sourceName)
    );

    expect(violations).toEqual([]);
  });

  test("valida contrato normalizado de perfiles", () => {
    Object.entries(PROFILE_DATASET).forEach(([handle, profile]) => {
      const normalized = normalizeProfileShape(profile);
      expectProfileContract(normalized, `profiles.${handle}`);
    });
  });

  test("valida contrato normalizado de news y comentarios", () => {
    NEWS_DATASET.forEach((news, newsIndex) => {
      const normalized = normalizeNewsShape(news);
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
