import {
  HISTORY_PEOPLE_DATASET,
  HISTORY_NEWS_DATASET,
  HISTORY_SOURCES_DATASET,
} from "../../../mockData/history";
import { HISTORY_TABS } from "../config/historyTabs.config";
import { hydrateProfileEntry } from "../../../repositories/profile/selectors";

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

function hydrateHistoryNews(news) {
  return {
    ...news,
    ...hydrateProfileEntry(news),
    comments: Array.isArray(news.comments) ? news.comments.map(hydrateHistoryComment) : [],
  };
}

export function getHistoryTabs() {
  return HISTORY_TABS;
}

export function getHistoryNews() {
  return HISTORY_NEWS_DATASET.map(hydrateHistoryNews);
}

export function getHistoryPeople() {
  return HISTORY_PEOPLE_DATASET.map(hydrateThreadEntry);
}

export function getHistorySources() {
  return HISTORY_SOURCES_DATASET.map(hydrateThreadEntry);
}

export const HISTORY_TABS_DATA = getHistoryTabs();
export const HISTORY_NEWS = getHistoryNews();
export const HISTORY_PEOPLE = getHistoryPeople();
export const HISTORY_SOURCES = getHistorySources();
