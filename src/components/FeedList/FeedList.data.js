import { FEED_ITEM_TYPE } from "../FeedItem";

export const FEED_LIST_STATUS = {
  loading: "loading",
  error: "error",
  empty: "empty",
};

export const DEFAULT_FEED_LIST_MESSAGES = {
  [FEED_ITEM_TYPE.post]: {
    loading: "Cargando publicaciones...",
    empty: "No hay publicaciones para mostrar.",
  },
  [FEED_ITEM_TYPE.opinion]: {
    loading: "",
    empty: "",
  },
};

export const resolveFeedListStatus = ({ items = [], isLoading, error }) => {
  if (isLoading) return FEED_LIST_STATUS.loading;
  if (error) return FEED_LIST_STATUS.error;
  if (items.length === 0) return FEED_LIST_STATUS.empty;
  return null;
};
