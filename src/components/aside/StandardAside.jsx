import AsideSearch from "./AsideSearch";
import { TrendPanel } from "./TrendPanel";
import FeaturedSourcesPanel from "./FeaturedSourcesPanel";
import styles from "./StandardAside.module.css";

/**
 * Shared aside composition used by every non-Explore interface.
 *
 * Centralizes the search + trends + featured-sources recipe. Each slot is
 * optional so pages that only need part of the recipe (e.g. TrendDetail,
 * SearchResults, which show no search or trends) can still share this
 * component. `betweenSearchAndTrend` and `children` let a page insert its own
 * page-specific block (e.g. Forums' rules card, Following's suggestions
 * card) without re-deriving the whole composition.
 *
 * @param {Object} props
 * @param {Object} [props.search] - Props forwarded as-is to `AsideSearch`.
 * Omit to hide the search block entirely.
 * @param {Object} [props.trend] - Props forwarded as-is to `TrendPanel`.
 * Omit to hide the trends block entirely.
 * @param {Object} [props.sources] - Props forwarded as-is to
 * `FeaturedSourcesPanel`. Omit to hide the sources block entirely.
 * @param {import("react").ReactNode} [props.betweenSearchAndTrend] - Extra
 * content rendered between the search and trends blocks.
 * @param {import("react").ReactNode} [props.children] - Extra content
 * rendered after everything else.
 * @returns {import("react").ReactElement}
 */
export default function StandardAside({
  search,
  trend,
  sources,
  betweenSearchAndTrend = null,
  children = null,
}) {
  return (
    <>
      {search ? (
        <AsideSearch {...search} className={[styles.search, search.className].filter(Boolean).join(" ")} />
      ) : null}
      {betweenSearchAndTrend}
      {trend ? <TrendPanel {...trend} /> : null}
      {sources ? <FeaturedSourcesPanel {...sources} /> : null}
      {children}
    </>
  );
}
