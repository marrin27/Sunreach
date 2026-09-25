import {
  DEFAULT_OPINION_INTEGRITY_STATUS,
  OPINION_INTEGRITY_STATUS,
  isValidOpinionIntegrityStatus,
} from "@/features/posts/entities/opinion/opinionIntegrityStatus";

const STATUS_CONFIG = {
  [OPINION_INTEGRITY_STATUS.NORMAL]: {
    label: "",
    icon: null,
    description: "",
  },
  [OPINION_INTEGRITY_STATUS.DISGUISED_AS_NEWS]: {
    label: "Misrepresented as news",
    icon: "fa-solid fa-triangle-exclamation",
    description:
      "This opinion presents itself as neutral reporting but functions as news content, bypassing the news verification process.",
  },
};

/**
 * Resolves the user-facing opinion integrity state.
 *
 * Mirrors `getReputationState` (news) but for the opinion-only concept of
 * content disguised as news. Normal opinions resolve to an empty label so
 * callers can skip rendering a badge for the common case.
 *
 * @param {object|null} opinion Opinion entity.
 * @param {object} [options]
 * @param {Function|null} [options.t=null] Optional i18n translator.
 * @returns {object} Integrity status, icon, label, and description.
 */
export function getOpinionIntegrityState(opinion, { t = null } = {}) {
  const rawStatus = opinion?.integrityStatus ?? opinion?.integrity?.status;
  const status = isValidOpinionIntegrityStatus(rawStatus)
    ? rawStatus
    : DEFAULT_OPINION_INTEGRITY_STATUS;
  const config = STATUS_CONFIG[status];

  return {
    status,
    icon: config.icon,
    label: t ? t(`opinionIntegrity.status.${status}.label`, {}, config.label) : config.label,
    description: t
      ? t(`opinionIntegrity.status.${status}.description`, {}, config.description)
      : config.description,
  };
}