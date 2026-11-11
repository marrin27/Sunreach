import http, { isMockApiMode, request } from "@/api/httpClient";
import {
  isArrayPayload,
  isObjectPayload,
  resolveApiOrMock,
  mutateApiOrMock,
} from "@/api/apiRepository";
import { hydrateNewsCollection } from "@/contracts/hydration";
import { normalizeListShape, normalizeNewsShape } from "@/contracts/normalizers";
import { findUserById, getCurrentUser, hydrateUserEntry } from "@/features/user/repositories";
import { adaptPostDocumentToUiEntity } from "@/features/posts/repositories/postDocument.repository.mock";
import { LISTS_OVERVIEW_DATASET } from "./lists.overview.mock";

const LISTS_DOMAIN = "lists";
const PAGE_SIZE = 50;

async function requestListMutation(_label, path, options, _details) {
  return request(path, options);
}

function isListPayload(list) {
  return isObjectPayload(list) &&
    (typeof list._id === "string" || typeof list.id === "string") &&
    typeof (list.title ?? list.name) === "string";
}

function hydrateListEntry(list) {
  const hydratedList = {
    ...list,
    routeId: String(list.routeId ?? list._id ?? list.id),
    createdBy: {
      ...list.createdBy,
      ...hydrateUserEntry(list.createdBy ?? {}),
    },
    news: hydrateNewsCollection(list.news, hydrateUserEntry),
  };

  return normalizeListShape(hydratedList);
}

function mapApiListPreview(preview, _listId) {
  if (preview == null) return null;

  try {
    if (
      !isObjectPayload(preview) ||
      typeof (preview._id ?? preview.publicId) !== "string" ||
      typeof preview.authorId !== "string" ||
      typeof preview.text !== "string"
    ) {
      throw new Error("Preview does not match the post document shape");
    }

    const adapted = normalizeNewsShape(adaptPostDocumentToUiEntity(preview));
    return { ...adapted, ...hydrateUserEntry(adapted) };
  } catch {
    return null;
  }
}

function mapApiList(list) {
  const id = String(list._id ?? list.id);
  const currentUser = getCurrentUser();
  const creatorId = String(list.createdByUserId ?? "");
  const isCurrentUser = Boolean(currentUser?.id && creatorId === String(currentUser.id));
  const creator = isCurrentUser
    ? { ...currentUser, isCurrentUser: true }
    : {
        ...(findUserById(creatorId) ?? {}),
        id: creatorId,
        isCurrentUser: false,
      };
  const preview = mapApiListPreview(list.preview, id);

  return normalizeListShape({
    ...list,
    id,
    routeId: id,
    name: list.title ?? list.name,
    description: list.description ?? "",
    visibility: list.visibility ?? "private",
    defaultSort: list.defaultSort ?? "manual",
    createdByUserId: creatorId,
    createdBy: creator,
    preview,
    news: [],
    newsCount: Number.isFinite(Number(list.newsCount)) ? Number(list.newsCount) : undefined,
    newsLoaded: false,
  });
}

function mapApiListPost(item) {
  const post = item?.post;
  if (!isObjectPayload(post)) {
    throw new Error("Invalid list post response");
  }

  const adapted = post._id || post.publicId
    ? adaptPostDocumentToUiEntity(post)
    : post;
  const entity = normalizeNewsShape({
    ...adapted,
    id: post.publicId ?? post.id ?? adapted.id ?? item.postId ?? item._id,
    _id: adapted._id ?? item.postId,
    postId: item.postId ?? adapted._id ?? adapted.id,
    listItemId: item._id,
    addedAt: item.addedAt ?? null,
    position: item.position ?? null,
  });

  return {
    ...entity,
    ...hydrateUserEntry(entity),
  };
}

function getTimestamp(value) {
  const timestamp = new Date(value ?? 0).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function getPostPopularity(post) {
  const stats = post?.stats ?? {};
  return Number(stats.likes ?? 0) +
    Number(stats.replies ?? 0) +
    Number(stats.retweets ?? 0) +
    Number(stats.views ?? 0);
}

function sortMockListPosts(posts, sort) {
  const items = [...posts];
  const compareByPosition = (a, b) => Number(a.position ?? 0) - Number(b.position ?? 0);
  const compareByAddedAt = (direction) => (a, b) =>
    direction * (
      getTimestamp(a.addedAt ?? a.post?.addedAt) -
      getTimestamp(b.addedAt ?? b.post?.addedAt)
    );

  switch (sort) {
    case "addedRecent":
      return items.sort((a, b) => compareByAddedAt(-1)(a, b) || compareByPosition(a, b));
    case "addedFirst":
      return items.sort((a, b) => compareByAddedAt(1)(a, b) || compareByPosition(a, b));
    case "recent":
      return items.sort((a, b) =>
        getTimestamp(b.post?.publishedAt ?? b.publishedAt) -
          getTimestamp(a.post?.publishedAt ?? a.publishedAt) ||
        compareByPosition(a, b)
      );
    case "oldest":
      return items.sort((a, b) =>
        getTimestamp(a.post?.publishedAt ?? a.publishedAt) -
          getTimestamp(b.post?.publishedAt ?? b.publishedAt) ||
        compareByPosition(a, b)
      );
    case "popular":
      return items.sort((a, b) =>
        getPostPopularity(b.post ?? b) - getPostPopularity(a.post ?? a) ||
        compareByPosition(a, b)
      );
    case "manual":
    default:
      return items.sort(compareByPosition);
  }
}

function mockListById(listId) {
  return getListsOverview().find(
    (list) => String(list.id) === String(listId) || String(list.routeId) === String(listId)
  ) ?? null;
}

export function getListsOverview() {
  return LISTS_OVERVIEW_DATASET.map(hydrateListEntry);
}

export async function listListsOverview() {
  const mock = isMockApiMode(LISTS_DOMAIN);
  const payload = await resolveApiOrMock({
    path: "/lists",
    mockResolver: getListsOverview,
    validate: (data) =>
      (isArrayPayload(data) && data.every(isListPayload)) ||
      (isObjectPayload(data) && isArrayPayload(data.items) && data.items.every(isListPayload)),
    domain: LISTS_DOMAIN,
  });

  const rawLists = Array.isArray(payload) ? payload : payload.items;
  return mock ? rawLists : rawLists.map(mapApiList);
}

export async function listListPosts(listId, { sort = "manual", limit = 20, skip = 0 } = {}) {
  if (!listId) throw new Error("listId is required");

  if (isMockApiMode(LISTS_DOMAIN)) {
    const list = mockListById(listId);
    if (!list) {
      return { items: [], count: 0, limit, skip };
    }
    const news = Array.isArray(list.news) ? list.news : [];
    const listItems = news.map((post, index) => ({
      _id: post.listItemId ?? `${list.id}-${post.id}`,
      listId: list.id,
      postId: post._id ?? post.id,
      addedAt: post.addedAt ?? post.publishedAt ?? null,
      position: post.position ?? index,
      post,
    }));
    const sortedItems = sortMockListPosts(listItems, sort);
    return {
      items: sortedItems.slice(skip, skip + limit),
      count: news.length,
      limit,
      skip,
    };
  }

  const query = new URLSearchParams({
    sort,
    limit: String(limit),
    skip: String(skip),
  });
  const path = `/lists/${encodeURIComponent(listId)}/posts?${query}`;
  const payload = await http.get(path);
  if (!isObjectPayload(payload) || !isArrayPayload(payload.items)) {
    throw new Error("Invalid list posts response");
  }

  return {
    ...payload,
    items: payload.items.map(mapApiListPost),
  };
}

export async function getAllListPosts(listId, sort = "manual") {
  const firstPage = await listListPosts(listId, { sort, limit: PAGE_SIZE, skip: 0 });
  const items = [...firstPage.items];
  const count = Number(firstPage.count ?? items.length);

  for (let skip = items.length; skip < count; skip += PAGE_SIZE) {
    const page = await listListPosts(listId, { sort, limit: PAGE_SIZE, skip });
    items.push(...page.items);
    if (page.items.length === 0) break;
  }

  return { items, count };
}

export async function createList(values = {}) {
  const title = String(values.title ?? values.name ?? "").trim();
  if (!title) throw new Error("List title is required");

  const payload = {
    name: title,
    description: String(values.description ?? "").trim(),
    visibility: values.visibility ?? "private",
    defaultSort: values.defaultSort ?? "manual",
  };

  const result = await mutateApiOrMock({
    path: "/lists",
    payload,
    mockResolver: () => ({
      _id: `mock-list-${Date.now()}`,
      ...payload,
      createdByUserId: getCurrentUser()?.id ?? "",
      createdAt: new Date().toISOString(),
    }),
    validate: isListPayload,
    domain: LISTS_DOMAIN,
  });
  return mapApiList(result);
}

export async function savePublicList(listId) {
  if (!listId) throw new Error("listId is required");
  if (isMockApiMode(LISTS_DOMAIN)) {
    return;
  }

  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:save", path, { method: "POST" }, { listId });
}

export async function removeList(listId) {
  if (!listId) throw new Error("listId is required");
  if (isMockApiMode(LISTS_DOMAIN)) {
    return;
  }

  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:remove", path, { method: "DELETE" }, { listId });
}

export async function addPostToList(listId, postId) {
  if (!listId || !postId) throw new Error("listId and postId are required");
  if (isMockApiMode(LISTS_DOMAIN)) {
    return;
  }

  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:add", path, { method: "POST" }, { listId, postId });
}

export async function updateListPostPosition(listId, postId, position) {
  if (!listId || !postId || !Number.isFinite(position)) {
    throw new Error("listId, postId, and a valid position are required");
  }
  if (isMockApiMode(LISTS_DOMAIN)) {
    return;
  }

  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}/position`;
  await requestListMutation(
    "post:position",
    path,
    { method: "PATCH", body: { position } },
    { listId, postId, position }
  );
}

export async function removePostFromList(listId, postId) {
  if (!listId || !postId) throw new Error("listId and postId are required");
  if (isMockApiMode(LISTS_DOMAIN)) {
    return;
  }

  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:remove", path, { method: "DELETE" }, { listId, postId });
}

export function findListById(id) {
  if (!id) return null;

  return getListsOverview().find((list) => String(list.id) === String(id)) ?? null;
}

export const LISTS_OVERVIEW = getListsOverview();
