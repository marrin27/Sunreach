import { SecondaryOptionsMenu } from "../../../../../components/menus/SecondaryOptionsMenu";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./ForumDetailMembersPanel.module.css";

export function ForumDetailMembersPanel({ forumId, sections, onOpenProfile, getMemberMenuItems }) {
  const { t } = useI18n();
  return (
    <div className={styles.memberPanel}>
      {sections.map((section) => (
        <section key={section.id} className={styles.memberSection} aria-label={section.label}>
          <h2 className={styles.memberSectionTitle}>{section.label}</h2>
          <ul className={styles.memberList}>
            {section.items.map((member) => (
              <li key={`${forumId}-${member.handle}-row`} className={styles.memberListItem}>
                <div className={styles.memberRow}>
                  <button
                    type="button"
                    className={styles.memberIdentityButton}
                    onClick={() => onOpenProfile?.(member.profile)}
                  >
                    {member.profile?.avatarUrl ? (
                      <img
                        className={styles.memberListAvatar}
                        src={member.profile.avatarUrl}
                        alt={member.profile.displayName}
                        loading="lazy"
                      />
                    ) : (
                      <span className={styles.memberListAvatar} aria-hidden="true" />
                    )}
                    <span className={styles.memberText}>
                      <span className={styles.memberName}>{member.profile?.displayName}</span>
                      <span className={styles.memberHandle}>{member.profile?.handle}</span>
                    </span>
                  </button>
                  <div className={styles.memberRowActions}>
                    <SecondaryOptionsMenu
                      className={styles.memberOptionsWrap}
                      buttonAriaLabel={t(
                        "forums.memberOptions",
                        { name: member.profile?.displayName ?? member.handle },
                        "Opciones de {{name}}"
                      )}
                      items={getMemberMenuItems(member)}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
