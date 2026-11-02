import { useEffect } from "react";
import screenLayoutStyles from "./AppThreeColumnScreen.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { restorePostOriginScroll } from "@/application/navigation/bridges/post/postScrollMemory";

/**
 * AppThreeColumnScreen component.
 *
 * General scaffold for three-column screens.
 * Slots: sidebar (navigation), main (content), aside (right rail).
 *
 * @param {Object} props - Component props.
 * @param {import("react").ReactNode} props.sidebar - Sidebar content.
 * @param {import("react").ReactNode} props.main - Main content.
 * @param {import("react").ReactNode} props.aside - Aside content.
 * @param {import("react").Ref} props.scrollContainerRef - Ref for main scroller.
 * @param {import("react").Ref} props.asideRef - Ref for aside.
 * @param {string} [props.pageClassName=""] - Additional page class.
 * @param {string} [props.layoutClassName=""] - Additional layout class.
 * @param {string} [props.contentClassName=""] - Additional content class.
 * @param {string} [props.asideClassName=""] - Additional aside class.
 * @param {string} [props.sidebarClassName=""] - Additional sidebar class.
 * @param {string} [props.asideInnerClassName=""] - Additional aside inner class.
 * @returns {import("react").ReactElement} The three-column screen layout.
 */
export default function AppThreeColumnScreen({
  sidebar,
  main,
  aside,
  scrollContainerRef,
  asideRef,
  pageClassName = "",
  layoutClassName = "",
  contentClassName = "",
  asideClassName = "",
  sidebarClassName = "",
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
    <div className={`${screenLayoutStyles.page} ${pageClassName}`.trim()}>
      <div className={`${screenLayoutStyles.layout} ${layoutClassName}`.trim()}>
        {sidebar ? (
          <div className={`${screenLayoutStyles.sidebarRail} ${sidebarClassName}`.trim()}>
            {sidebar}
          </div>
        ) : null}

        <div
          ref={scrollContainerRef}
          data-post-navigation-scroll-container
          className={`${screenLayoutStyles.contentRegion} ${screenLayoutStyles.threeColumnLayout} ${contentClassName}`.trim()}
        >
          <div className={screenLayoutStyles.threeColumnMain} data-main-inner>
            {main}
          </div>

          <aside
            ref={asideRef}
            className={`${screenLayoutStyles.threeColumnAside} ${asideClassName}`.trim()}
            aria-label={t("aria.contextPanel", {}, "Context panel")}
          >
            <div
              className={`${screenLayoutStyles.threeColumnAsideInner} ${asideInnerClassName}`.trim()}
              data-aside-inner
            >
              {aside}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
