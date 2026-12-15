import http, { request } from "@/api/httpClient";
import { isArrayPayload, isObjectPayload } from "@/api/apiRepository";
import { normalizeListShape, normalizeNewsShape } from "@/contracts/normalizers";
import { getCurrentUser, hydrateUserEntry } from "@/features/user/repositories";
import { adaptPostEnvelopeItemToNews } from "@/features/posts";
import { PAGE_LIMITS } from "@/config/pagination.config";

const PAGE_SIZE = PAGE_LIMITS.listPosts;

async function requestListMutation(_label, path, options, _details) {
  return request(path, options);
}

/**
 * Checks the minimum list contract before normalization.
 *
 * This validation distinguishes partial objects or API errors from a real list
 * that can feed navigation and forms.
 *
 * @param {*} list - Candidate received from the backend.
 * @returns {boolean} `true` when the candidate contains identity and title fields.
 */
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

/**
 * Loads the overview of every visible list.
 *
 * @returns {Promise<Array<Object>>} Lists normalized for the interface.
 * @throws {Error} When the payload violates the array/item contract.
 */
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

/**
 * Loads one list's metadata (`GET /lists/{listId}`).
 *
 * Lets the interface open a public list that is neither the user's own nor
 * saved, for example one reached from another user's profile.
 *
 * @param {string} listId - Backend list id.
 * @returns {Promise<Object|null>} Normalized list, or null without an id.
 * @throws {Error} When the payload violates the list contract.
 */
export async function getListById(listId) {
  const safeListId = String(listId ?? "").trim();
  if (!safeListId) {
    return null;
  }

  const payload = await http.get(`/lists/${encodeURIComponent(safeListId)}`);
  if (!isObjectPayload(payload) || !isListPayload(payload)) {
    throw new Error("Invalid API response");
  }

  return mapApiList(payload);
}

/**
 * Loads the public lists created by a user (`GET /users/{userId}/lists`).
 *
 * Feeds the Lists tab of a profile. Private lists never come back, whoever
 * asks.
 *
 * @param {string} userIdOrHandle - Backend user id or public handle.
 * @returns {Promise<Array<Object>>} Lists normalized for the interface.
 * @throws {Error} When the payload violates the list contract.
 */
export async function listPublicListsByUser(userIdOrHandle) {
  const safeUserId = String(userIdOrHandle ?? "").trim();
  if (!safeUserId) {
    return [];
  }

  const payload = await http.get(`/users/${encodeURIComponent(safeUserId)}/lists`);
  if (!isObjectPayload(payload) || !isArrayPayload(payload.items) || !payload.items.every(isListPayload)) {
    throw new Error("Invalid API response");
  }

  return payload.items.map(mapApiList);
}

/**
 * Retrieves one page of posts belonging to a list.
 *
 * @param {string} listId - Backend identifier or route id.
 * @param {Object} [options] - Pagination and sorting options.
 * @param {"manual"|string} [options.sort="manual"] - Requested sort mode.
 * @param {number} [options.limit=20] - Maximum page size.
 * @param {number} [options.skip=0] - Number of skipped elements.
 * @returns {Promise<Object>} Normalized payload containing an `items` array.
 * @throws {Error} When the id is missing or the backend contract is invalid.
 */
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

/**
 * Retrieves every list page up to the reported item count.
 *
 * The API paginates with `skip` and does not expose a stable cursor. This
 * function preserves backend order and stops on an empty intermediate page,
 * preventing infinite loops when inconsistent data is returned.
 *
 * @param {string} listId - List identifier or slug.
 * @param {"manual"|string} [sort="manual"] - Requested sort mode.
 * @returns {Promise<{items:Array<Object>,count:number}>} All posts and the reported count.
 */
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

/**
 * Creates a private or public list from values validated by the caller.
 *
 * @param {Object} [values={}] - Creation form values.
 * @returns {Promise<Object>} List normalized from the backend response.
 * @throws {Error} When the title is missing or the response is not a valid list.
 */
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

/**
 * Saves a public list into the user's collections.
 *
 * @param {string} listId - List identifier.
 * @returns {Promise<void>}
 */
export async function savePublicList(listId) {
  if (!listId) throw new Error("listId is required");
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:save", path, { method: "POST" }, { listId });
}

/**
 * Deletes a list owned by the user.
 *
 * @param {string} listId - List identifier.
 * @returns {Promise<void>}
 */
export async function removeList(listId) {
  if (!listId) throw new Error("listId is required");
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:remove", path, { method: "DELETE" }, { listId });
}

/**
 * Adds a post to a list.
 *
 * @param {string} listId - Destination list identifier.
 * @param {string} postId - Public/backend post identifier.
 * @returns {Promise<void>}
 */
export async function addPostToList(listId, postId) {
  if (!listId || !postId) throw new Error("listId and postId are required");
  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:add", path, { method: "POST" }, { listId, postId });
}

/**
 * Updates a post's manual position inside a list.
 *
 * @param {string} listId - List identifier.
 * @param {string} postId - Post identifier.
 * @param {number} position - Numeric position selected by the caller.
 * @returns {Promise<void>}
 */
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

/**
 * Updates the editable details of a list the current user created.
 *
 * Only the fields present in `values` are sent.
 *
 * @param {string} listId - List identifier.
 * @param {{name?: string, description?: string, visibility?: string}} values - Fields to change.
 * @returns {Promise<void>}
 */
export async function updateListDetails(listId, values = {}) {
  if (!listId) throw new Error("listId is required");
  const body = {};
  if (values.name !== undefined) body.name = String(values.name).trim();
  if (values.description !== undefined) body.description = String(values.description).trim();
  if (values.visibility !== undefined) body.visibility = values.visibility;
  if (Object.keys(body).length === 0) return;
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation("list:update", path, { method: "PATCH", body }, { listId, ...body });
}

/**
 * Persists the default sort of a list the current user created.
 *
 * @param {string} listId - List identifier.
 * @param {string} defaultSort - API sort criteria (recent, oldest, addedRecent, addedFirst, popular, manual).
 * @returns {Promise<void>}
 */
export async function updateListDefaultSort(listId, defaultSort) {
  if (!listId || !defaultSort) throw new Error("listId and defaultSort are required");
  const path = `/lists/${encodeURIComponent(listId)}`;
  await requestListMutation(
    "list:sort",
    path,
    { method: "PATCH", body: { defaultSort } },
    { listId, defaultSort }
  );
}

/**
 * Removes a post from a list.
 *
 * @param {string} listId - List identifier.
 * @param {string} postId - Post identifier.
 * @returns {Promise<void>}
 */
export async function removePostFromList(listId, postId) {
  if (!listId || !postId) throw new Error("listId and postId are required");
  const path = `/lists/${encodeURIComponent(listId)}/posts/${encodeURIComponent(postId)}`;
  await requestListMutation("post:remove", path, { method: "DELETE" }, { listId, postId });
}
