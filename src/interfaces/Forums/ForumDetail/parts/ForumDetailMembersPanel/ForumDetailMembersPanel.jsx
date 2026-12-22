import { SecondaryOptionsMenu } from "@/components/menus/SecondaryOptionsMenu";
import UserHandle from "@/components/users/UserHandle/UserHandle";
import Avatar from "@/components/users/Avatar";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./ForumDetailMembersPanel.module.css";

/**
 * Renders grouped forum members and moderation menus.
 *
 * Menu items are computed by the detail controller because moderation depends on
 * current-user role, target role, and transfer/admin rules.
 *
 * @param {Object} props - Members panel props.
 * @param {string} props.forumId - Active forum id.
 * @param {Array<Object>} props.sections - Grouped member sections.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @param {Function} props.getMemberMenuItems - Member menu resolver.
 * @returns {import("react").ReactElement} Forum members panel.
 */
export function ForumDetailMembersPanel({ forumId, sections, onOpenProfile, getMemberMenuItems }) {
  const { t } = useI18n();
  return (
    <div className={styles.memberPanel}>
      {sections.map((section) => (
        <section key={section.id} className={styles.memberSection} aria-label={section.label}>
          <h2 className={styles.memberSectionTitle}>{section.label}</h2>
          <ul className={styles.memberList}>
            {section.items.map((member) => (
              <li key={member.handle ? `${forumId}-${member.handle}` : `${forumId}-${section.id}`} className={styles.memberListItem}>
                <div className={styles.memberRow}>
                  <button
                    type="button"
                    className={styles.memberIdentityButton}
                    onClick={() => onOpenProfile?.(member.profile)}
                  >
                    <Avatar
                      avatarUrl={member.profile?.avatarUrl}
                      displayName={member.profile?.displayName}
                      handle={member.profile?.handle ?? member.handle}
                      className={styles.memberListAvatar}
                    />
                    <span className={styles.memberText}>
                      <span className={styles.memberName}>{member.profile?.displayName}</span>
                      <UserHandle handle={member.profile?.handle ?? member.handle} className={styles.memberHandle} />
                    </span>
                  </button>
                  <div className={styles.memberRowActions}>
                    <SecondaryOptionsMenu
                      className={styles.memberOptionsWrap}
                      buttonAriaLabel={t(
                        "forums.memberOptions",
                        { name: member.profile?.displayName ?? member.handle },
                        "Options for {{name}}"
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
