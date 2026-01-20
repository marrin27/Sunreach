export const POST_LIST_STATUS = {
  loading: "loading",
  error: "error",
  empty: "empty",
};

export const DEFAULT_POST_LIST_MESSAGES = {
  loading: "Cargando publicaciones...",
  empty: "No hay publicaciones para mostrar.",
};

export const resolvePostListStatus = ({ posts = [], isLoading, error }) => {
  if (isLoading) return POST_LIST_STATUS.loading;
  if (error) return POST_LIST_STATUS.error;
  if (posts.length === 0) return POST_LIST_STATUS.empty;
  return null;
};
