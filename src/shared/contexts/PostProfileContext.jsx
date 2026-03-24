import { createCascadingActionContext } from "./createCascadingActionContext";

const {
  ActionContext: PostProfileContext,
  ActionProvider: BasePostProfileProvider,
  useAction: usePostProfileAction,
} = createCascadingActionContext();

export function PostProfileProvider({ onOpenProfile = null, children }) {
  return (
    <BasePostProfileProvider action={onOpenProfile}>
      {children}
    </BasePostProfileProvider>
  );
}

export { usePostProfileAction };

export default PostProfileContext;
