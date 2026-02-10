import { getLinkLabel } from "../../shared/utils/links";

export function ProfileListPreview({ list, isOwnProfile, isSaved, onToggleSaveList, styles }) {
  const previewPost = list.posts?.[0] ?? null;
  const previewText = previewPost?.text ?? "";
  const previewLineClamp = Math.min(14, Math.max(3, Math.ceil(previewText.length / 70)));
  const canShowMediaPreview = Boolean(
    (previewPost?.media || previewPost?.video || previewPost?.links?.length) &&
      previewText.length < 650
  );
  const postCountLabel = `${list.posts?.length ?? 0} noticias`;

  return (
    <article className={styles.listEntry}>
      <button type="button" className={styles.listEntryButton} aria-label={`Abrir la lista ${list.name}`}>
        <div className={styles.listEntryContent}>
          <div className={styles.listHeader}>
            <div className={styles.listInfo}>
              <h3 className={styles.listTitle}>{list.name}</h3>
              <p className={styles.listMeta}>{postCountLabel}</p>
            </div>
            {!isOwnProfile ? (
              <div className={styles.listHeaderActions}>
                <button
                  type="button"
                  className={styles.listEntryMenuButton}
                  aria-label={isSaved ? "Quitar lista de guardadas" : "Guardar lista"}
                  onClick={(event) => onToggleSaveList(event, list)}
                >
                  <i className={`${isSaved ? "fa-solid" : "fa-regular"} fa-bookmark`}></i>
                </button>
              </div>
            ) : null}
          </div>
          <div className={styles.previewFrame}>
            {previewPost ? (
              <>
                <div className={styles.previewHeadline}>
                  <span className={styles.previewSource}>{previewPost.displayName}</span>
                  <span className={styles.previewHandle}>{previewPost.handle}</span>
                </div>
                <p className={styles.previewExcerpt} style={{ WebkitLineClamp: previewLineClamp }}>
                  {previewPost.text}
                </p>
                {canShowMediaPreview && (
                  <div className={styles.previewMedia} aria-hidden>
                    {previewPost.media && (
                      <div
                        className={styles.previewImage}
                        style={{ backgroundImage: `url(${previewPost.media})` }}
                      />
                    )}
                    {previewPost.video && (
                      <div className={styles.previewVideoPlaceholder}>
                        <i className="fa-solid fa-video"></i>
                        <span>Video</span>
                      </div>
                    )}
                    {Array.isArray(previewPost.links) && previewPost.links.length > 0 && (
                      <div className={styles.previewLinks}>
                        {previewPost.links.slice(0, 2).map((link) => {
                          const label = getLinkLabel(link);
                          return label ? (
                            <span key={label} className={styles.previewLinkItem}>
                              {label}
                            </span>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                )}
                <span className={styles.previewHint}>Abrir lista completa</span>
              </>
            ) : (
              <span className={styles.previewEmpty}>Aún no hay publicaciones guardadas</span>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}
