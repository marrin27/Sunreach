import {
  HISTORY_PEOPLE_DATASET,
  HISTORY_POSTS_DATASET,
  HISTORY_SOURCES_DATASET,
  HISTORY_TABS,
} from "../domain/history";
import { hydrateProfileEntry } from "./profile/selectors";

function hydrateThreadEntry(entry) {
  return {
    ...entry,
    ...hydrateProfileEntry(entry),
  };
}

function hydrateHistoryComment(comment) {
  return {
    ...comment,
    ...hydrateProfileEntry(comment),
    replies: Array.isArray(comment.replies) ? comment.replies.map(hydrateThreadEntry) : [],
  };
}

function hydrateHistoryPost(post) {
  return {
    ...post,
    ...hydrateProfileEntry(post),
    comments: Array.isArray(post.comments) ? post.comments.map(hydrateHistoryComment) : [],
  };
}

export function getHistoryTabs() {
  return HISTORY_TABS;
}

export function getHistoryPosts() {
  return HISTORY_POSTS_DATASET.map(hydrateHistoryPost);
}

export function getHistoryPeople() {
  return HISTORY_PEOPLE_DATASET.map(hydrateThreadEntry);
}

export function getHistorySources() {
  return HISTORY_SOURCES_DATASET.map(hydrateThreadEntry);
}

export const HISTORY_TABS_DATA = getHistoryTabs();
export const HISTORY_POSTS = getHistoryPosts();
export const HISTORY_PEOPLE = getHistoryPeople();
export const HISTORY_SOURCES = getHistorySources();
