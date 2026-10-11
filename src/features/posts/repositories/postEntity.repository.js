/**
 * Cross-domain post entity resolver.
 *
 * Post detail routes can be opened from Home, History, Lists, Notifications,
 * User timelines, or Forums. This module provides the new PostEntityResolver
 * class with explicit entry points, and legacy functions for backward compatibility.
 */
import {
  resolvePostEntity as legacyResolvePostEntity,
  findNewsById as legacyFindNewsById,
  findForumNewsById as legacyFindForumNewsById,
  findForumOpinionGroupById as legacyFindForumOpinionGroupById,
  getCanonicalNewsEntities,
  resolveScopeForumId as legacyResolveScopeForumId,
} from "./postEntity.repository.legacy";

import { PostEntityResolver, postEntityResolver } from "./postEntityResolver";

export {
  PostEntityResolver,
  postEntityResolver,
  legacyResolvePostEntity as resolvePostEntity,
  legacyFindNewsById as findNewsById,
  legacyFindForumNewsById as findForumNewsById,
  legacyFindForumOpinionGroupById as findForumOpinionGroupById,
  getCanonicalNewsEntities,
  legacyResolveScopeForumId as resolveScopeForumId,
};