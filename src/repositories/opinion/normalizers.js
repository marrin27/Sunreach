const DEFAULT_OPINION_POSITIONS = [
  { id: "a-favor", label: "A favor" },
  { id: "en-contra", label: "En contra" },
  { id: "neutral", label: "Neutral" },
];

const DEFAULT_OPINION_CONCLUSIONS = [
  { id: "align-sources", label: "Alinear las fuentes antes de publicar." },
  { id: "define-responsibles", label: "Definir responsables por turno para validar incidencias." },
];

/**
 * Resolves opinion position rows for non-poll, non-AMA opinion formats.
 *
 * @param {Object} [opinion={}] - Raw opinion record.
 * @param {Object} [config={}] - Opinion format flags.
 * @param {boolean} [config.hasPoll=false] - Whether the opinion has poll options.
 * @param {boolean} [config.isAma=false] - Whether the opinion is an AMA.
 * @param {boolean} [config.isDefaultFormat=false] - Whether the opinion uses default format.
 * @returns {Array<Object>} Position rows with support counts.
 */
export function resolveOpinionPositions(opinion = {}, { hasPoll = false, isAma = false, isDefaultFormat = false } = {}) {
  const basePositions =
    !hasPoll &&
    !isAma &&
    !isDefaultFormat &&
    Array.isArray(opinion.positions) &&
    opinion.positions.length
      ? opinion.positions
      : !hasPoll && !isAma && !isDefaultFormat
        ? DEFAULT_OPINION_POSITIONS
        : [];

  const totalSupport = Math.max(0, opinion.participantCount ?? 0);
  const supportBase = basePositions.length ? Math.floor(totalSupport / basePositions.length) : 0;
  const supportRemainder = basePositions.length ? totalSupport % basePositions.length : 0;

  return basePositions.map((position, index) => ({
    id: position.id ?? `pos-${index + 1}`,
    label: position.label ?? position.name ?? `Newsura ${index + 1}`,
    supportCount:
      Number.isFinite(position.supportCount)
        ? position.supportCount
        : supportBase + (index < supportRemainder ? 1 : 0),
  }));
}

/**
 * Resolves conclusion rows for opinion formats that support conclusions.
 *
 * @param {Object} [opinion={}] - Raw opinion record.
 * @param {Object} [config={}] - Opinion format flags.
 * @param {boolean} [config.hasPoll=false] - Whether the opinion has poll options.
 * @param {boolean} [config.isAma=false] - Whether the opinion is an AMA.
 * @param {boolean} [config.isDefaultFormat=false] - Whether the opinion uses default format.
 * @returns {Array<string>} Opinion conclusions.
 */
export function resolveOpinionConclusions(opinion = {}, { hasPoll = false, isAma = false, isDefaultFormat = false } = {}) {
  if (hasPoll || isAma || isDefaultFormat) {
    return [];
  }

  return Array.isArray(opinion.conclusions) && opinion.conclusions.length
    ? opinion.conclusions.filter(Boolean)
    : DEFAULT_OPINION_CONCLUSIONS;
}

/**
 * Resolves AMA questions with opinion-scoped ids.
 *
 * @param {Object} [opinion={}] - Raw opinion record.
 * @param {boolean} [isAma=false] - Whether the opinion is an AMA.
 * @returns {Array<Object>} AMA questions with stable ids and nullable answers.
 */
export function resolveAmaQuestions(opinion = {}, isAma = false) {
  if (!isAma || !Array.isArray(opinion.amaQuestions)) {
    return [];
  }

  return opinion.amaQuestions.map((question, index) => {
    const questionId = question?.id ?? `question-${index + 1}`;
    const fullId = questionId.startsWith(`${opinion.id}-`)
      ? questionId
      : `${opinion.id}-${questionId}`;

    return {
      ...question,
      id: fullId,
      answer: question.answer ?? null,
    };
  });
}
