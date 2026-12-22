import styles from "../../Lists.module.css";
import { useI18n } from "@/i18n/I18nContext";
import { NewsDetailPanel } from "@/components/posts";
import { AddNewsToListProvider } from "../../contexts/AddNewsToListContext";
import AddNewsToListView from "../../AddNewsToList";

/**
 * Exported frontend helper for ListsAddNewsSurface.
 * @returns {*} Module-specific result.
 */
export default function ListsAddNewsSurface({
  targetList,
  previewNews,
  conversationMode,
  onClosePreview,
  onEditNews,
  visibilityRootRef,
  contextValue,
}) {
  const { t } = useI18n();

  return (
    <section
      className={styles.addNewsMain}
      aria-label={t("lists.addNewsMainSectionLabel", {}, "Add news to a list")}
    >
      {previewNews ? (
        <NewsDetailPanel
          news={previewNews}
          onBack={onClosePreview}
          backButtonAriaLabel="Back to results"
          onEditNews={onEditNews}
          visibilityRootRef={visibilityRootRef}
          initialConversationMode={conversationMode}
          autoFocusComposer={conversationMode === "contribution"}
        />
      ) : (
        <AddNewsToListProvider value={contextValue}>
          <AddNewsToListView targetList={targetList} />
        </AddNewsToListProvider>
      )}
    </section>
  );
}
