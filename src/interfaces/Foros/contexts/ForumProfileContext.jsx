import { createCascadingActionContext } from "../../../shared/contexts/createCascadingActionContext";

const {
  ActionContext: ForumProfileContext,
  ActionProvider: BaseForumProfileProvider,
  useAction: useForumProfileAction,
} = createCascadingActionContext();

export function ForumProfileProvider({ onOpenProfile = null, children }) {
  return (
    <BaseForumProfileProvider action={onOpenProfile}>
      {children}
    </BaseForumProfileProvider>
  );
}

export { useForumProfileAction };

export default ForumProfileContext;
