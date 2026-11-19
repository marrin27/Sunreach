import listsCollection from "@collections/user_lists.json";
import listItemsCollection from "@collections/list_posts.json";
import { canonicalUsersById, normalizeCanonicalHandle } from "./canonicalUsers";
import { CURRENT_USER_HANDLE } from "@/features/user/repositories/user.mock";
import {
  canonicalPostsById,
  adaptCanonicalPostToMockNews,
  isOwnerActive,
} from "./canonicalPosts";
import { toArray } from "./collectionUtils";
import { isPublicPost } from "@/features/posts/model/postVisibility";

export function listCanonicalLists() {
  const listItemsByListId = new Map();
  listItemsCollection.forEach((item) => {
    const items = listItemsByListId.get(item.listId) ?? [];
    items.push(item);
    listItemsByListId.set(item.listId, items);
  });

  return listsCollection.map((list) => {
    const creator = canonicalUsersById.get(list.createdByUserId);
    const news = toArray(listItemsByListId.get(list._id))
      .sort((a, b) => Number(a.position ?? 0) - Number(b.position ?? 0))
      .map((item) => ({
        item,
        post: canonicalPostsById.get(item.postId ?? item.feedId),
      }))
      .filter(({ post }) => post && isPublicPost(post))
      .filter(({ post }) => isOwnerActive(post))
      .map(({ item, post }) => ({
        ...adaptCanonicalPostToMockNews(post),
        listItemId: item._id,
        addedAt: item.addedAt,
        position: item.position,
      }));

    return {
      id: list._id,
      routeId: list._id,
      name: list.name,
      description: list.description,
      visibility: list.visibility,
      createdBy: {
        handle: creator?.handle ?? "",
        isCurrentUser:
          normalizeCanonicalHandle(creator?.handle) ===
          normalizeCanonicalHandle(CURRENT_USER_HANDLE),
      },
      news,
    };
  });
}