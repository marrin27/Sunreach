import { createContext, useContext } from "react";

const ForumEditorModalContext = createContext(null);

export function ForumEditorModalProvider({ value, children }) {
  return <ForumEditorModalContext.Provider value={value}>{children}</ForumEditorModalContext.Provider>;
}

function useForumEditorModalContext() {
  const context = useContext(ForumEditorModalContext);

  if (!context) {
    throw new Error("useForumEditorModalContext debe usarse dentro de ForumEditorModalProvider");
  }

  return context;
}

export function useForumEditorBannerState() {
  return useForumEditorModalContext().bannerState;
}

export function useForumEditorRulesState() {
  return useForumEditorModalContext().rulesState;
}

export function useForumEditorFormState() {
  return useForumEditorModalContext().formState;
}
