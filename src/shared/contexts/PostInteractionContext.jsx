import { createContext, useContext, useMemo } from "react";

const noop = () => {};

const PostInteractionContext = createContext({
  openPostDetail: null,
  openOpinionDetail: null,
  setInteractionHandlers: noop,
});

export function PostInteractionProvider({
  children,
  openPostDetail = null,
  openOpinionDetail = null,
}) {
  const value = useMemo(
    () => ({
      openPostDetail,
      openOpinionDetail,
      setInteractionHandlers: noop,
    }),
    [openOpinionDetail, openPostDetail]
  );

  return (
    <PostInteractionContext.Provider value={value}>
      {children}
    </PostInteractionContext.Provider>
  );
}

export function usePostInteraction() {
  return useContext(PostInteractionContext);
}

export default PostInteractionContext;
