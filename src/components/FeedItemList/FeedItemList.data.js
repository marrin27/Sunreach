import { FEED_ITEM_TYPE } from "../feeds/feedCard/FeedItemCard";

export const FEED_ITEM_LIST_STATUS = {
  loading: "loading",
  error: "error",
  empty: "empty",
};

export const DEFAULT_FEED_ITEM_LIST_MESSAGES = {
  [FEED_ITEM_TYPE.post]: {
    loading: "Cargando publicaciones...",
    empty: "No hay publicaciones para mostrar.",
  },
  [FEED_ITEM_TYPE.opinion]: {
    loading: "",
    empty: "",
  },
};

export const resolveFeedItemListStatus = ({ items = [], isLoading, error }) => {
  if (isLoading) return FEED_ITEM_LIST_STATUS.loading;
  if (error) return FEED_ITEM_LIST_STATUS.error;
  if (items.length === 0) return FEED_ITEM_LIST_STATUS.empty;
  return null;
};
