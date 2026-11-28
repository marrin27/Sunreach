import http, { request } from "@/api/httpClient";
import { isArrayPayload, isObjectPayload } from "@/api/apiRepository";
import { normalizeListShape, normalizeNewsShape } from "@/contracts/normalizers";
import { getCurrentUser, hydrateUserEntry } from "@/features/user/repositories";
import { adaptPostEnvelopeItemToNews } from "@/features/posts/repositories/postEnvelopeAdapter";

const PAGE_SIZE = 50;

async function requestListMutation(_label, path, options, _details) {
  return request(path, options);
}

function isListPayload(list) {
  return isObjectPayload(list) &&
    (typeof list._id === "string" || typeof list.id === "string") &&
    typeof (list.title ?? list.name) === "string";
}

/**
 * Adapts the post envelope the backend embeds in a list overview as its preview.
 *
 * @param {Object|null} preview Post envelope (`entityType`, `entity`, `author`, `forum`).
 * @returns {Object|null} UI news entity or null when the payload is not usable.
 */
function mapApiListPreview(preview) {
  if (preview == null) return null;

  try {
    if (!isObjectPayload(preview) || !isObjectPayload(preview.entity)) {
      throw new Error("Preview does not match the post envelope shape");
    }

    const adapted = normalizeNewsShape(adaptPostEnvelopeItemToNews(preview));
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
        ...(list.createdBy ?? {}),
        id: creatorId,
        isCurrentUser: false,
      };

  const preview = mapApiListPreview(list.preview);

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

  const adapted = adaptPostEnvelopeItemToNews(post);
  const entity = normalizeNewsShape({
    ...adapted,
    id: adapted.id ?? item.postId ?? item._id,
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

export async function listListsOverview() {
  const payload = await http.get("/lists");
  const isValid =
    (isArrayPayload(payload) && payload.every(isListPayload)) ||
    (isObjectPayload(payload) &&
      isArrayPayload(payload.items) &&
      payload.items.every(isListPayload));
  if (!isValid) throw new Error("Invalid API response");

  const rawLists = Array.isArray(payload) ? payload : payload.items;
  return rawLists.map(mapApiList);
}

export async function listListPosts(listId, { sort = "manual", limit = 20, skip = 0 } = {}) {
  if (!listId) throw new Error("listId is required");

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

  const result = await http.post("/lists", payload);
  if (!isListPayload(result)) throw new Error("Invalid API response");
  return mapApiList(result);
}

export async function savePublicList(listId) {
  if (!listId) throw new Error("listId is required");
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:save", path, { method: "POST" }, { listId });
}

export async function removeList(listId) {
  if (!listId) throw new Error("listId is required");
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:remove", path, { method: "DELETE" }, { listId });
}

export async function addPostToList(listId, postId) {
  if (!listId || !postId) throw new Error("listId and postId are required");
  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:add", path, { method: "POST" }, { listId, postId });
}

export async function updateListPostPosition(listId, postId, position) {
  if (!listId || !postId || !Number.isFinite(position)) {
    throw new Error("listId, postId, and a valid position are required");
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
  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:remove", path, { method: "DELETE" }, { listId, postId });
}
