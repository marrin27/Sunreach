import { useMemo } from "react";

import { formatNewsRelativeTimeLabel } from "@/utils/date";
import { formatOpinionFormat, formatOpinionStatus, resolveOpinionStatusId } from "./opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollTimeStatus,
  getPollTotalVotes,
} from "./polling/pollState";
import OpinionDetailPanel from "./detailPanel/OpinionDetailPanel";
import styles from "./card/OpinionCard.module.css";
import { secondaryMetaClasses } from "../shared/styles/postStyleContract";
import { POST_PAGE_VARIANT, resolvePostPageStyles } from "../shared/styles/postPageStyles";
import { renderPostAvatar } from "../shared/avatar/renderPostAvatar";
import { normalizeMediaCollection } from "../shared/media/normalizeMediaItem";
import ReputationBadge from "../shared/ReputationBadge/ReputationBadge";
import { getOpinionIntegrityState } from "./opinionIntegrityState";
import { getOpinionIntegritySeverity } from "@/features/posts/entities/opinion/opinionIntegrityStatus";
import { useOpinionPollState } from "./polling/useOpinionPollState";
import { useI18n } from "@/i18n/I18nContext";
import { resolvePublishedAt } from "@/contracts/dateResolution";


/**
 * Converts a domain opinion entity into the normalized post-card item shape.
 *
 * @param {object} [opinion={}] Domain opinion entity.
 * @returns {object} Post-card data derived from the opinion entity.
 */
export function buildOpinionPostItem(opinion = {}) {
  const createdByUser = opinion.createdBy ?? {};
  return {
    id: opinion.id,
    author: {
      displayName: createdByUser.displayName ?? opinion.displayName,
      handle: createdByUser.handle ?? opinion.handle,
      avatarUrl: createdByUser.avatarUrl ?? opinion.avatarUrl,
    },
    publishedAt: resolvePublishedAt(opinion),
    // The backend sends the opinion body as `text`; `context` is the legacy field.
    text: opinion.context ?? opinion.text,
    media: normalizeMediaCollection(opinion.media ?? [], {
      idFactory: (_, index) =>
        index === 0
          ? `${opinion.id ?? "opinion"}-media-main`
          : `${opinion.id ?? "opinion"}-media-${index}`,
      defaultAlt: "Contenido adjunto",
    }),
    links: Array.isArray(opinion.links) ? opinion.links.filter(Boolean) : [],
    poll: opinion.poll ?? null,
    metaBadges: [],
    actionsData: opinion.stats ?? {},
    raw: opinion,
  };
}

/**
 * Builds the generic post-card configuration for one opinion entity.
 *
 * The hook subscribes to poll state and folds opinion-specific status, format,
 * poll rendering, avatar rendering, and detail-panel integration into the
 * adapter contract consumed by `PostCard`.
 *
 * @param {object} opinion Domain opinion entity.
 * @returns {object} Post card configuration for opinion entities.
 */
export function useOpinionCardConfig(opinion) {
  const { t } = useI18n();
  const poll = opinion?.poll ?? null;
  const localizedPoll = useMemo(
    () => ({
      ...(poll ?? {}),
      options: (Array.isArray(poll?.options) ? poll.options : [])
        .filter(Boolean)
        .map((option) => ({
          ...option,
          label: option?.label ?? option?.labelKey ?? "",
        }))
        .filter((option) => Boolean(option.label)),
    }),
    [poll]
  );
  const { pollOptions, state, onToggleOption } = useOpinionPollState(opinion?.id ?? "opinion", localizedPoll);
  const selectedPollOptions = useMemo(() => state.selectedOptions ?? [], [state.selectedOptions]);
  const pollVoteState = useMemo(() => state.voteState ?? {}, [state.voteState]);

  return useMemo(() => {
    const { isClosed } = getPollTimeStatus(localizedPoll?.endsAt, { t });
    const statusId = resolveOpinionStatusId({
      isPoll: pollOptions.length > 0,
      isPollClosed: isClosed,
      status: opinion?.status,
    });
    const status = formatOpinionStatus({
      status: statusId,
      participantCount: opinion?.participantCount,
    }, t);
    const integrityState = getOpinionIntegrityState(opinion, { t });
    const opinionFormatLabel = formatOpinionFormat(opinion?.format, t);
    const specialFormatMetaLabel =
      opinion?.format && opinion.format !== "default" && opinionFormatLabel
        ? t("post.formatLabel", { format: opinionFormatLabel }, "Format: {{format}}")
        : "";
    const shouldShowPollResults = Boolean(pollOptions.length && (isClosed || selectedPollOptions.length));
    const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
    const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
    const pollInfoLabel = pollOptions.length
      ? buildPollInfoLabel({ totalVotes: pollTotalVotes, allowMultiple: localizedPoll?.allowMultiple, t })
      : "";

    return {
      type: "opinion",
      styles: resolvePostPageStyles(POST_PAGE_VARIANT.CARD),
      buildHeader: ({ postItem }) => ({
        displayName: postItem.author?.displayName,
        handle: postItem.author?.handle,
        forumRole: opinion?.authorForumRole ?? null,
        timeLabel: formatNewsRelativeTimeLabel(postItem.publishedAt),
        renderSecondary: () => (
          <span className={secondaryMetaClasses.statusGroup}>
            {statusId ? (
              <span className={`${styles.metaBadge} ${statusId === "active" ? styles.statusActive : styles.statusInactive}`.trim()}>
                {status.label}
              </span>
            ) : null}
            {specialFormatMetaLabel ? <span className={styles.metaDetail}>{specialFormatMetaLabel}</span> : null}
            {pollInfoLabel ? <span className={styles.metaDetail}>{pollInfoLabel}</span> : status.detail ? <span className={styles.metaDetail}>{status.detail}</span> : null}
            <ReputationBadge
              severity={getOpinionIntegritySeverity(integrityState.status)}
              label={integrityState.label}
              icon={integrityState.icon}
            />
          </span>
        ),
      }),

      renderAvatar: ({ postItem }) =>
        renderPostAvatar({
          avatarUrl: postItem.author?.avatarUrl,
          displayName: postItem.author?.displayName,
          handle: postItem.author?.handle,
          ...resolvePostPageStyles(POST_PAGE_VARIANT.CARD).avatarClasses,
        }),

      mapToActionsItem: (mappedOpinion) => mappedOpinion,
      renderBodyExtras: () =>
        pollOptions.length ? (
          <ul className={styles.pollOptions}>
            {pollOptions.slice(0, 5).map((option) => {
              const optionId = option.id ?? option.label;
              const isSelected = selectedPollOptions.includes(optionId);
              const percentage = pollPercentages[optionId] ?? 0;
              return (
                <li key={optionId} className={styles.pollOption}>
                  <button
                    type="button"
                    className={`${styles.pollOptionButton} ${isSelected ? styles.pollOptionSelected : ""}`.trim()}
                    aria-pressed={isSelected}
                    disabled={isClosed}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleOption(optionId);
                    }}
                  >
                    {shouldShowPollResults ? <span className={styles.pollOptionFill} aria-hidden="true" style={{ width: `${percentage}%` }} /> : null}
                    <span className={styles.pollOptionMarker} aria-hidden="true" />
                    <span className={styles.pollOptionLabel}>{option.label}</span>
                    {shouldShowPollResults ? <span className={styles.pollOptionPercentage}>{percentage}%</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null,
      DetailPanelComponent: OpinionDetailPanel,
      buildDetailPanelProps: (nextOpinion) => ({ opinion: nextOpinion }),
    };
  }, [localizedPoll, onToggleOption, opinion, pollOptions, pollVoteState, selectedPollOptions, t]);
}

