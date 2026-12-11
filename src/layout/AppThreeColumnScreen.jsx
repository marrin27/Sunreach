import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import screenLayoutStyles from "./AppThreeColumnScreen.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { useSidebarActions } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/contexts/SidebarActionsContext";
import { restorePostOriginScroll } from "@/application/navigation/bridges/post/postScrollMemory";

const CONTENT_SLOT_STYLE = { display: "contents" };
const HIDDEN_FRAME_STYLE = { display: "none" };
const DEFAULT_FRAME_CONFIG = {
  pageClassName: "",
  layoutClassName: "",
  sidebarClassName: "",
  hasSidebar: true,
};

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const AppThreeColumnShellContext = createContext(null);

function joinClassNames(...classNames) {
  return classNames.filter(Boolean).join(" ");
}

function isSameFrameConfig(current, next) {
  return (
    current.pageClassName === next.pageClassName &&
    current.layoutClassName === next.layoutClassName &&
    current.sidebarClassName === next.sidebarClassName &&
    current.hasSidebar === next.hasSidebar
  );
}

function ContentRegion({
  main,
  aside,
  scrollContainerRef,
  asideRef,
  contentClassName = "",
  asideClassName = "",
  asideInnerClassName = "",
}) {
  const { t } = useI18n();

  useEffect(() => {
    if (typeof window === "undefined") return;
    restorePostOriginScroll(
      `${window.location.pathname}${window.location.search}`,
      scrollContainerRef?.current
    );
  }, [scrollContainerRef]);

  return (
    <div
      ref={scrollContainerRef}
      data-post-navigation-scroll-container
      className={joinClassNames(
        screenLayoutStyles.contentRegion,
        screenLayoutStyles.threeColumnLayout,
        contentClassName
      )}
    >
      <div className={screenLayoutStyles.threeColumnMain} data-main-inner>
        {main}
      </div>

      <aside
        ref={asideRef}
        className={joinClassNames(screenLayoutStyles.threeColumnAside, asideClassName)}
        aria-label={t("aria.contextPanel", {}, "Context panel")}
      >
        <div
          className={joinClassNames(screenLayoutStyles.threeColumnAsideInner, asideInnerClassName)}
          data-aside-inner
        >
          {aside}
        </div>
      </aside>
    </div>
  );
}

function ShellScreen({
  shell,
  sidebar,
  pageClassName = "",
  layoutClassName = "",
  sidebarClassName = "",
  ...regionProps
}) {
  const sidebarActions = useSidebarActions();
  const ownerRef = useRef({});
  const { contentSlotEl, registerFrame, registerSidebarActions } = shell;
  const hasSidebar = Boolean(sidebar);

  useLayoutEffect(() => {
    registerFrame({ pageClassName, layoutClassName, sidebarClassName, hasSidebar });
  }, [hasSidebar, layoutClassName, pageClassName, registerFrame, sidebarClassName]);

  useLayoutEffect(
    () => registerSidebarActions(ownerRef.current, sidebarActions),
    [registerSidebarActions, sidebarActions]
  );

  return createPortal(<ContentRegion {...regionProps} />, contentSlotEl);
}

function StandaloneScreen({
  shell,
  sidebar,
  pageClassName = "",
  layoutClassName = "",
  sidebarClassName = "",
  ...regionProps
}) {
  const suppressFrame = shell?.suppressFrame;
  const releaseFrame = shell?.releaseFrame;

  useLayoutEffect(() => {
    suppressFrame?.();
    return () => releaseFrame?.();
  }, [releaseFrame, suppressFrame]);

  return (
    <div className={joinClassNames(screenLayoutStyles.page, pageClassName)}>
      <div className={joinClassNames(screenLayoutStyles.layout, layoutClassName)}>
        {sidebar ? (
          <div className={joinClassNames(screenLayoutStyles.sidebarRail, sidebarClassName)}>
            {sidebar}
          </div>
        ) : null}
        <ContentRegion {...regionProps} />
      </div>
    </div>
  );
}

/**
 * Renders the shared three-column layout, or portals its content into a
 * persistent app-shell frame when one is present.
 */
export default function AppThreeColumnScreen(props) {
  const shell = useContext(AppThreeColumnShellContext);
  const canUseShell =
    Boolean(shell) && (!props.sidebar || props.sidebar.type === shell.SidebarComponent);

  return canUseShell ? (
    <ShellScreen shell={shell} {...props} />
  ) : (
    <StandaloneScreen shell={shell} {...props} />
  );
}

/**
 * Persistent frame for route screens. Route-level sidebar actions are
 * registered by ShellScreen so sidebar transitions keep each view's snapshot
 * behavior while the sidebar itself remains mounted.
 */
export function AppThreeColumnShellFrame({
  sidebar,
  fallbackSidebarActions = null,
  isHidden = false,
  children,
}) {
  const [contentSlotEl, setContentSlotEl] = useState(null);
  const [frameConfig, setFrameConfig] = useState(DEFAULT_FRAME_CONFIG);
  const [suppressedCount, setSuppressedCount] = useState(0);
  const [registeredSidebarActions, setRegisteredSidebarActions] = useState(null);
  const sidebarActionsRegistrationRef = useRef(null);

  const registerFrame = useCallback((nextConfig) => {
    setFrameConfig((current) => (isSameFrameConfig(current, nextConfig) ? current : nextConfig));
  }, []);
  const suppressFrame = useCallback(() => setSuppressedCount((count) => count + 1), []);
  const releaseFrame = useCallback(() => setSuppressedCount((count) => Math.max(0, count - 1)), []);
  const registerSidebarActions = useCallback((owner, actions) => {
    const registration = { owner, actions };
    sidebarActionsRegistrationRef.current = registration;
    setRegisteredSidebarActions(actions);

    return () => {
      if (sidebarActionsRegistrationRef.current !== registration) return;
      sidebarActionsRegistrationRef.current = null;
      setRegisteredSidebarActions(null);
    };
  }, []);

  const SidebarComponent = sidebar?.type ?? null;
  const shellValue = useMemo(
    () =>
      contentSlotEl
        ? {
            contentSlotEl,
            SidebarComponent,
            registerFrame,
            registerSidebarActions,
            suppressFrame,
            releaseFrame,
          }
        : null,
    [
      SidebarComponent,
      contentSlotEl,
      registerFrame,
      registerSidebarActions,
      releaseFrame,
      suppressFrame,
    ]
  );

  const isFrameHidden = isHidden || suppressedCount > 0;
  const showSidebar = Boolean(sidebar) && frameConfig.hasSidebar;

  return (
    <SidebarActionsProvider value={registeredSidebarActions ?? fallbackSidebarActions}>
      <AppThreeColumnShellContext.Provider value={shellValue}>
        <div
          className={joinClassNames(screenLayoutStyles.page, frameConfig.pageClassName)}
          style={isFrameHidden ? HIDDEN_FRAME_STYLE : undefined}
          data-app-shell-frame
        >
          <div className={joinClassNames(screenLayoutStyles.layout, frameConfig.layoutClassName)}>
            {showSidebar ? (
              <div className={joinClassNames(screenLayoutStyles.sidebarRail, frameConfig.sidebarClassName)}>
                {sidebar}
              </div>
            ) : null}
            <div ref={setContentSlotEl} style={CONTENT_SLOT_STYLE} />
          </div>
        </div>
        {shellValue ? children : null}
      </AppThreeColumnShellContext.Provider>
    </SidebarActionsProvider>
  );
}
