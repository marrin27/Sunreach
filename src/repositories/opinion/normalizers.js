import {
  DEFAULT_OPINION_CONCLUSIONS,
  DEFAULT_OPINION_POSITIONS,
} from "../../mockData/feed/opinions";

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

export function resolveOpinionConclusions(opinion = {}, { hasPoll = false, isAma = false, isDefaultFormat = false } = {}) {
  if (hasPoll || isAma || isDefaultFormat) {
    return [];
  }

  return Array.isArray(opinion.conclusions) && opinion.conclusions.length
    ? opinion.conclusions.filter(Boolean)
    : DEFAULT_OPINION_CONCLUSIONS;
}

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
