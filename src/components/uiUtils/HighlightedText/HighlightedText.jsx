import { createContext, useContext, useMemo } from "react";

const SearchHighlightContext = createContext("");

/**
 * Provides the active search query to every `HighlightedText` below it.
 *
 * Outside a provider the query is empty and `HighlightedText` renders plain text.
 *
 * @param {Object} props
 * @param {string} props.query Submitted search query.
 * @param {import("react").ReactNode} props.children Subtree to highlight.
 * @returns {import("react").ReactElement} Provider element.
 */
export function SearchHighlightProvider({ query = "", children }) {
  return <SearchHighlightContext.Provider value={query}>{children}</SearchHighlightContext.Provider>;
}

/**
 * Splits a raw query into highlightable terms (leading `@`/`#` removed).
 *
 * @param {string} query Raw search query.
 * @returns {string[]} Unique non-empty terms, longest first.
 */
function extractTerms(query) {
  const terms = String(query ?? "")
    .split(/\s+/)
    .map((term) => term.replace(/^[@#]+/, "").trim())
    .filter(Boolean);
  return [...new Set(terms.map((term) => term.toLowerCase()))].sort((a, b) => b.length - a.length);
}

/**
 * Renders text with the current search terms in bold (case-insensitive).
 *
 * @param {Object} props
 * @param {string} props.text Text to render.
 * @param {string} [props.query] Explicit query; defaults to the provider's.
 * @returns {import("react").ReactElement|string} Text with `<strong>` matches.
 */
export default function HighlightedText({ text, query }) {
  const contextQuery = useContext(SearchHighlightContext);
  const effectiveQuery = query ?? contextQuery;
  const pattern = useMemo(() => {
    const terms = extractTerms(effectiveQuery);
    if (!terms.length) return null;
    const escaped = terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return new RegExp(`(${escaped.join("|")})`, "gi");
  }, [effectiveQuery]);

  const value = String(text ?? "");
  if (!pattern || !value) return value;

  // With one capture group, odd indexes of the split are the matches.
  return (
    <>
      {value.split(pattern).map((part, index) =>
        index % 2 === 1 ? <strong key={index}>{part}</strong> : part
      )}
    </>
  );
}
