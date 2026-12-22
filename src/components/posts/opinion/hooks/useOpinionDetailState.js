import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getCurrentUser } from "@/features/user/repositories/currentUser";
import { normalizeUserHandle } from "@/features/user/repositories/normalizers";
import { formatOpinionFormat, formatOpinionStatus, resolveOpinionStatusId } from "../opinionFormatting";
import {
  buildPollInfoLabel,
  getPollPercentages,
  getPollState,
  getPollTimeStatus,
  getPollTotalVotes,
  subscribeToPollState,
} from "../polling/pollState";

/**
 * Builds derived state for the opinion detail panel.
 *
 * The hook centralizes stance filtering, AMA/poll mode detection, poll-store
 * subscription, author detection, and localized metadata so the detail panel can
 * stay focused on rendering.
 *
 * @param {object} params
 * @param {object} params.safeOpinion Opinion entity with safe defaults applied.
 * @param {Array<object>} params.basePositions Debate/stance positions.
 * @param {Function} params.buildInitials Fallback initials builder.
 * @param {Function} params.t Translation function.
 * @returns {object} Derived opinion detail state and setters.
 */
export function useOpinionDetailState({ safeOpinion, basePositions, buildInitials, t }) {
  const [localPositions, setLocalPositions] = useState([]);
  const lastOpinionIdRef = useRef(null);
  const [activeCommentFilter, setActiveCommentFilter] = useState("todos");
  const [composerPositionId, setComposerPositionId] = useState(null);
  const [isOtherStanceSelected, setIsOtherStanceSelected] = useState(false);
  const [stanceDraft, setStanceDraft] = useState("");

  const createdByUser = safeOpinion.createdBy ?? {};
  const displayName = createdByUser.displayName ?? safeOpinion.displayName;
  const handle = createdByUser.handle ?? safeOpinion.handle;
  const initials = buildInitials(displayName, handle) ?? "";

  const conclusions = useMemo(
    () => (Array.isArray(safeOpinion.conclusions) ? safeOpinion.conclusions.filter(Boolean) : []),
    [safeOpinion.conclusions]
  );

  const poll = safeOpinion.poll ?? null;
  const pollOptions = useMemo(
    () =>
      (Array.isArray(poll?.options) ? poll.options : [])
        .filter(Boolean)
        .map((option) => ({
          ...option,
          label: option?.label ?? option?.labelKey ?? "",
        }))
        .filter((option) => Boolean(option.label)),
    [poll?.options]
  );

  const pollState = useSyncExternalStore(
    (callback) => subscribeToPollState(safeOpinion.id, callback),
    () => getPollState(safeOpinion.id, pollOptions),
    () => getPollState(safeOpinion.id, pollOptions)
  );

  useEffect(() => {
    const opinionId = safeOpinion.id ?? null;
    if (!opinionId || lastOpinionIdRef.current === opinionId) {
      return;
    }

    setLocalPositions(basePositions);
    setComposerPositionId(basePositions[0]?.id ?? null);
    setActiveCommentFilter("todos");
    setIsOtherStanceSelected(false);
    setStanceDraft("");
    getPollState(safeOpinion.id, pollOptions);
    lastOpinionIdRef.current = opinionId;
  }, [basePositions, pollOptions, safeOpinion.id]);

  const displayedPositions = localPositions.length ? localPositions : basePositions;
  const positionLabelMap = useMemo(
    () => new Map(displayedPositions.map((position) => [position.id, position.label])),
    [displayedPositions]
  );

  const decorateComments = useMemo(() => {
    const shouldUseStanceMode = basePositions.length > 0;
    if (!shouldUseStanceMode) return safeOpinion.comments ?? [];

    const applyFilter = (entries = []) =>
      entries
        .filter((entry) => (activeCommentFilter === "todos" ? true : entry.positionId === activeCommentFilter))
        .map((entry) => ({
          ...entry,
          positionLabel: positionLabelMap.get(entry.positionId) ?? entry.positionLabel,
          replies: applyFilter(entry.replies ?? []),
        }));

    return applyFilter(safeOpinion.comments ?? []);
  }, [activeCommentFilter, basePositions.length, positionLabelMap, safeOpinion.comments]);

  const isPoll = pollOptions.length > 0;
  const shouldUseStanceMode = basePositions.length > 0;
  const isAma = safeOpinion.format === "ama";
  const { isClosed: isPollClosed } = getPollTimeStatus(poll?.endsAt, { t });
  const opinionStatusId = resolveOpinionStatusId({ isPoll, isPollClosed, status: safeOpinion.status });
  const opinionStatus = formatOpinionStatus({
    status: opinionStatusId,
    participantCount: safeOpinion.participantCount,
  }, t);
  const opinionFormatLabel = formatOpinionFormat(safeOpinion.format, t);
  const specialFormatMetaLabel =
    safeOpinion.format && safeOpinion.format !== "default" && opinionFormatLabel
      ? t("post.formatLabel", { format: opinionFormatLabel }, "Format: {{format}}")
      : "";
  const isOpinionAuthor = useMemo(() => {
    const createdHandle = normalizeUserHandle(createdByUser.handle ?? safeOpinion.handle);
    const currentHandle = normalizeUserHandle(getCurrentUser()?.handle);
    return Boolean(createdHandle && currentHandle && createdHandle === currentHandle);
  }, [createdByUser.handle, safeOpinion.handle]);

  const pollVoteState = pollState.voteState ?? {};
  const selectedPollOptions = pollState.selectedOptions ?? [];
  const shouldShowPollResults = Boolean(pollOptions.length && (isPollClosed || selectedPollOptions.length));
  const pollPercentages = getPollPercentages(pollOptions, pollVoteState);
  const pollTotalVotes = getPollTotalVotes(pollOptions, pollVoteState);
  const pollInfoLabel = pollOptions.length
    ? buildPollInfoLabel({ totalVotes: pollTotalVotes, allowMultiple: poll?.allowMultiple, t })
    : "";

  return {
    poll,
    pollOptions,
    pollVoteState,
    selectedPollOptions,
    displayName,
    handle,
    initials,
    conclusions,
    decorateComments,
    displayedPositions,
    activeCommentFilter,
    setActiveCommentFilter,
    composerPositionId,
    setComposerPositionId,
    isOtherStanceSelected,
    setIsOtherStanceSelected,
    stanceDraft,
    setStanceDraft,
    shouldUseStanceMode,
    isPoll,
    isAma,
    opinionStatus,
    opinionStatusId,
    specialFormatMetaLabel,
    isOpinionAuthor,
    isPollClosed,
    shouldShowPollResults,
    pollPercentages,
    pollInfoLabel,
  };
}
