import { adaptPostDocumentToUiEntity, findPostByRoute, listPostDocuments } from "./postDocument.repository.mock";
import { getOpinionById } from "@/features/posts/entities/opinion/selectors";
import { getForumByRouteOrId, getForumNewsItems, getForumOpinionItems, getForumPublications } from "@/features/forums/repositories";
import { getNewsById } from "./news-source";
import { getHistoryNews } from "@/features/history/repositories/history.repository";
import { isPublicPost } from "../model/postVisibility";

/**
 * PostEntityResolver - Single source of truth for post entity resolution.
 *
 * Provides three explicit entry points:
 * - resolveScoped: For routed views with known scope context
 * - resolveGlobal: For search, notifications, cross-scope lookups
 * - resolveByRoute: For direct URL access with route params
 */
export class PostEntityResolver {
  #postsById;
  #postsByPublicId;
  #initialized;

  constructor() {
    this.#postsById = new Map();
    this.#postsByPublicId = new Map();
    this.#initialized = false;
  }

  #initialize() {
    if (this.#initialized) return;
    const posts = listPostDocuments();
    for (const post of posts) {
      if (post._id) {
        this.#postsById.set(String(post._id), post);
      }
      if (post.publicId) {
        this.#postsByPublicId.set(String(post.publicId), post);
      }
    }
    this.#initialized = true;
  }

  /**
   * Resolves a post entity by type and ID within a specific scope context.
   * Used by routed views (Home, Profile, Forums, Lists, History) where scope is known.
   *
   * @param {string} type - Entity type: "news" or "opinion"
   * @param {string|number} id - Entity ID or publicId
   * @param {Object} scopeContext - Route/scope context { scopeType, forum?, handle? }
   * @returns {Object|null} Resolved entity or null
   */
  resolveScoped(type, id, scopeContext = {}) {
    this.#initialize();

    if (!type || !id) return null;

    const normalizedId = String(id).trim();
    const unifiedPost = this.#postsById.get(normalizedId) ?? this.#postsByPublicId.get(normalizedId);
    if (unifiedPost && unifiedPost.type === type) {
      return isPublicPost(unifiedPost) ? adaptPostDocumentToUiEntity(unifiedPost) : null;
    }

    if (type === "news") {
      return this.#resolveScopedNews(normalizedId, scopeContext);
    }

    if (type === "opinion") {
      return this.#resolveScopedOpinion(normalizedId, scopeContext);
    }

    return null;
  }

  /**
   * Resolves a post entity globally without scope context.
   * Used by search, notifications, and cross-scope features.
   *
   * @param {string} type - Entity type: "news" or "opinion"
   * @param {string|number} id - Entity id or publicId
   * @returns {Object|null} Resolved entity or null
   */
  resolveGlobal(type, id) {
    this.#initialize();

    if (!type || !id) return null;

    const normalizedId = String(id).trim();
    const unifiedPost = this.#postsById.get(normalizedId) ?? this.#postsByPublicId.get(normalizedId);
    if (unifiedPost && unifiedPost.type === type) {
      return isPublicPost(unifiedPost) ? adaptPostDocumentToUiEntity(unifiedPost) : null;
    }

    if (type === "news") {
      return this.#resolveGlobalNews(normalizedId);
    }

    if (type === "opinion") {
      return getOpinionById(normalizedId);
    }

    return null;
  }

  /**
   * Resolves a post entity from route parameters.
   * Used by direct URL access (deep links, shared URLs).
   *
   * @param {Object} routeParams - { scope, ownerSlug, postType, publicId }
   * @returns {Object|null} Resolved entity or null
   */
  resolveByRoute(routeParams = {}) {
    this.#initialize();

    const post = findPostByRoute(routeParams);
    if (!post) return null;

    return adaptPostDocumentToUiEntity(post);
  }

  #resolveScopedNews(newsId, scopeContext) {
    const scopeForumId = this.#resolveScopeForumId(scopeContext);
    if (!scopeForumId) {
      return this.#resolveGlobalNews(newsId);
    }

    const publicationMatch = (getForumPublications(scopeForumId) ?? []).find(
      (item) => String(item.id) === newsId
    );
    if (publicationMatch) return adaptPostDocumentToUiEntity(publicationMatch);

    const groupMatch = (getForumNewsItems(scopeForumId) ?? []).find(
      (item) => String(item.id) === newsId
    );
    if (groupMatch) return adaptPostDocumentToUiEntity(groupMatch);

    return null;
  }

  #resolveGlobalNews(newsId) {
    const fromCore = getNewsById(newsId);
    if (fromCore) return fromCore;

    for (const news of getHistoryNews()) {
      if (String(news.id) === newsId) return news;
      const pageMatch = (news.pages ?? []).find((page) => String(page.id) === newsId);
      if (pageMatch) return pageMatch;
    }

    return null;
  }

  #resolveScopedOpinion(opinionId, scopeContext) {
    const scopeForumId = this.#resolveScopeForumId(scopeContext);
    if (!scopeForumId) {
      return getOpinionById(opinionId);
    }

    const match = (getForumOpinionItems(scopeForumId) ?? []).find(
      (item) => String(item.id) === opinionId
    );
    if (match) return adaptPostDocumentToUiEntity(match);

    return null;
  }

  #resolveScopeForumId(scopeContext) {
    if (!scopeContext || scopeContext.scopeType !== "forum") return null;

    const forumCandidates = [
      scopeContext?.forum?.id,
      scopeContext?.forum?.routeId,
      scopeContext?.forumId,
      scopeContext?.scopeSegment,
      scopeContext?.forum,
    ].filter(Boolean);

    for (const candidate of forumCandidates) {
      const forum = getForumByRouteOrId(candidate);
      if (forum?.id) return forum.id;
    }

    return null;
  }
}

export const postEntityResolver = new PostEntityResolver();