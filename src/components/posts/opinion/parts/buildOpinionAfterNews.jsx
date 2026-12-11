import MentionText from "@/components/texts/MentionText";
import { updatePollState } from "../polling/pollState";

/**
 * Builds the renderer displayed after the main opinion content.
 *
 * The returned renderer depends on opinion format: polls show vote options,
 * AMAs show question/answer rows, and stance-based debates show filters plus
 * conclusions.
 *
 * @param {object} params Opinion detail rendering state.
 * @returns {Function|null} Renderer for post-content opinion extras.
 */
export function buildOpinionAfterNews({
  isPoll,
  styles,
  pollOptions,
  selectedPollOptions,
  shouldShowPollResults,
  pollPercentages,
  isPollClosed,
  onTogglePollOption,
  isAma,
  amaQuestions,
  isOpinionAuthor,
  displayedPositions,
  conclusions,
  activeCommentFilter,
  setActiveCommentFilter,
  opinion,
  onOpenProfile,
  t,
}) {
  if (isPoll) {
    return () => (
      <div className={styles.pollPanel}>
        <ul className={styles.pollOptions}>
          {pollOptions.slice(0, 5).map((option) => {
            const optionId = option.id ?? option.label;
            const isSelected = selectedPollOptions.includes(optionId);
            const percentage = pollPercentages[optionId] ?? 0;
            return (
              <li key={optionId} className={styles.pollOption}>
                <button
                  type="button"
                  className={`${styles.pollOptionButton} ${
                    isSelected ? styles.pollOptionSelected : ""
                  }`.trim()}
                  aria-pressed={isSelected}
                  disabled={isPollClosed}
                  onClick={() => onTogglePollOption(optionId)}
                >
                  {shouldShowPollResults ? (
                    <span
                      className={styles.pollOptionFill}
                      aria-hidden="true"
                      style={{ width: `${percentage}%` }}
                    />
                  ) : null}
                  <span className={styles.pollOptionMarker} aria-hidden="true" />
                  <span className={styles.pollOptionLabel}>{option.label}</span>
                  {shouldShowPollResults ? (
                    <span className={styles.pollOptionPercentage}>{percentage}%</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  if (isAma && amaQuestions.length) {
    return () => (
      <div className={styles.amaSection}>
        <section className={styles.opinionSection}>
          <div className={styles.opinionSectionHeader}>
            <h2 className={styles.opinionSectionTitle}>{t("post.ama.questionsAndAnswers", {}, "Questions and answers")}</h2>
          </div>
          <ul className={styles.amaList}>
            {amaQuestions.map((question) => (
              <li key={question.id} className={styles.amaItem}>
                <div className={styles.amaQuestionRow}>
                  <span className={styles.amaIcon} aria-hidden="true">
                    <i className="fa-regular fa-circle-question" />
                  </span>
                  <p className={styles.amaQuestionText}><MentionText text={question.comment.text} onOpenProfile={onOpenProfile} /></p>
                  {isOpinionAuthor ? (
                    <button type="button" className={styles.amaReplyButton} disabled aria-label={t("common.replyToQuestion", {}, "Responder pregunta")}>
                      <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <div className={styles.amaAnswerRow}>
                  <span className={styles.amaIcon} aria-hidden="true">
                    <i className="fa-solid fa-reply" />
                  </span>
                  {question.answer?.text ? (
                    <div className={styles.amaAnswerContent}>
                      <p className={styles.amaAnswerText}><MentionText text={question.answer.text} onOpenProfile={onOpenProfile} /></p>
                    </div>
                  ) : (
                    <p className={styles.amaAnswerPending}>{t("post.ama.noAnswersYet", {}, "No answer yet.")}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  if (displayedPositions.length || conclusions.length) {
    return () => (
      <div className={styles.opinionExtras}>
        <section className={styles.opinionSection}>
          <div className={styles.opinionSectionHeader}>
            <h2 className={styles.opinionSectionTitle}>{t("post.opinions.positionsTitle", {}, "Posturas")}</h2>
          </div>
          <div className={styles.opinionPositions}>
            <button
              type="button"
              className={`${styles.opinionPositionButton} ${
                activeCommentFilter === "todos" ? styles.opinionPositionButtonActive : ""
              }`.trim()}
              onClick={() => setActiveCommentFilter("todos")}
            >
              <span className={styles.opinionPositionLabel}>{t("common.all", {}, "Todos")}</span>
            </button>
            {displayedPositions.map((position) => {
              const isActive = position.id === activeCommentFilter;
              return (
                <button
                  key={position.id}
                  type="button"
                  className={`${styles.opinionPositionButton} ${
                    isActive ? styles.opinionPositionButtonActive : ""
                  }`.trim()}
                  onClick={() => setActiveCommentFilter(position.id)}
                >
                  <span className={styles.opinionPositionLabel}>{position.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {conclusions.length ? (
          <section className={styles.opinionSection}>
            <h2 className={styles.opinionSectionTitle}>{t("post.opinions.conclusions")}</h2>
            <ul className={styles.opinionConclusionList}>
              {conclusions.map((item, index) => (
                <li key={`${opinion.id}-conclusion-${index}`}>
                  {item.label ?? item.text ?? item.name ?? item.labelKey}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    );
  }

  return null;
}

/**
 * Creates a poll option toggler for opinion detail panels.
 *
 * The toggler mirrors card-level poll behavior while rejecting missing option
 * ids and closed polls before mutating the shared poll store.
 *
 * @param {object} params
 * @param {object|null} params.poll Poll definition.
 * @param {object} params.safeOpinion Opinion entity.
 * @param {Array<object>} params.pollOptions Normalized poll options.
 * @returns {Function} Poll option toggle handler.
 */
export function buildPollOptionToggler({ poll, safeOpinion, pollOptions }) {
  return (optionId) => {
    if (!optionId || poll?.endsAt == null) {
      return;
    }

    const now = Date.now();
    if (new Date(poll.endsAt).getTime() < now) {
      return;
    }

    updatePollState(
      safeOpinion.id,
      (currentState) => {
        const currentSelected = currentState.selectedOptions ?? [];
        const currentVotesState = currentState.voteState ?? {};
        const nextVotesState = { ...currentVotesState };

        if (poll?.allowMultiple) {
          const isCurrentlySelected = currentSelected.includes(optionId);
          const currentVotes = Number.isFinite(nextVotesState[optionId]) ? nextVotesState[optionId] : 0;
          nextVotesState[optionId] = isCurrentlySelected ? Math.max(0, currentVotes - 1) : currentVotes + 1;
          const nextSelected = isCurrentlySelected
            ? currentSelected.filter((id) => id !== optionId)
            : [...currentSelected, optionId];
          return { ...currentState, selectedOptions: nextSelected, voteState: nextVotesState };
        }

        const previousSelection = currentSelected[0];
        if (previousSelection && previousSelection !== optionId) {
          const previousVotes = Number.isFinite(nextVotesState[previousSelection]) ? nextVotesState[previousSelection] : 0;
          nextVotesState[previousSelection] = Math.max(0, previousVotes - 1);
        }
        if (previousSelection !== optionId) {
          const currentVotes = Number.isFinite(nextVotesState[optionId]) ? nextVotesState[optionId] : 0;
          nextVotesState[optionId] = currentVotes + 1;
        }

        return { ...currentState, selectedOptions: [optionId], voteState: nextVotesState };
      },
      pollOptions
    );
  };
}
