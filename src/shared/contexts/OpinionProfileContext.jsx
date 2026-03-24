import { createCascadingActionContext } from "./createCascadingActionContext";

const {
  ActionContext: OpinionProfileContext,
  ActionProvider: BaseOpinionProfileProvider,
  useAction: useOpinionProfileAction,
} = createCascadingActionContext();

export function OpinionProfileProvider({ onOpenProfile = null, children }) {
  return (
    <BaseOpinionProfileProvider action={onOpenProfile}>
      {children}
    </BaseOpinionProfileProvider>
  );
}

export { useOpinionProfileAction };

export default OpinionProfileContext;
