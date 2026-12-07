import {
  CHALLENGE_BADGES,
  CHALLENGE_DECKS,
  CHALLENGE_LEVELS,
  UNLOCKABLE_LESSONS,
} from '../data/challengesData.js';

export function evaluateQuizAttempt(deck, selectedAnswers) {
  let correctCount = 0;
  let questionPoints = 0;

  for (const question of deck.questions) {
    const picked = selectedAnswers[question.id];
    if (picked === question.correctIndex) {
      correctCount += 1;
      questionPoints += question.points || 25;
    }
  }

  const totalQuestions = deck.questions.length;
  const accuracy =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = accuracy >= (deck.passThreshold ?? 50);
  const bonusPoints = passed ? deck.completionBonus || 0 : 0;
  const totalPoints = questionPoints + bonusPoints;

  return {
    challengeId: deck.id,
    challengeTitle: deck.title,
    category: deck.category,
    correctCount,
    totalQuestions,
    accuracy,
    passed,
    questionPoints,
    bonusPoints,
    pointsEarned: totalPoints,
  };
}

export function getLevelInfo(totalPoints = 0) {
  let current = CHALLENGE_LEVELS[0];
  let next = null;

  for (let i = 0; i < CHALLENGE_LEVELS.length; i += 1) {
    if (totalPoints >= CHALLENGE_LEVELS[i].minPoints) {
      current = CHALLENGE_LEVELS[i];
      next = CHALLENGE_LEVELS[i + 1] || null;
    }
  }

  const progressPercent = next
    ? Math.min(
        100,
        Math.round(
          ((totalPoints - current.minPoints) /
            (next.minPoints - current.minPoints)) *
            100,
        ),
      )
    : 100;

  return {
    level: current.level,
    title: current.title,
    totalPoints,
    nextLevel: next,
    pointsToNext: next ? Math.max(0, next.minPoints - totalPoints) : 0,
    progressPercent,
  };
}

export function computeUnlockedBadgeIds(history = []) {
  if (!Array.isArray(history) || history.length === 0) return [];

  const unlocked = new Set();
  unlocked.add('first-spark');

  if (history.some((entry) => entry.accuracy >= 75)) {
    unlocked.add('sharp-mind');
  }
  if (history.some((entry) => entry.accuracy === 100)) {
    unlocked.add('perfect-sweep');
  }

  const passedCategories = new Set(
    history.filter((entry) => entry.passed).map((entry) => entry.category),
  );
  const attemptedCategories = new Set(history.map((entry) => entry.category));
  const distinctCategories =
    passedCategories.size >= 2 ? passedCategories : attemptedCategories;

  if (distinctCategories.size >= 2) {
    unlocked.add('polymath');
  }

  const passedChallengeIds = new Set(
    history.filter((entry) => entry.passed).map((entry) => entry.challengeId),
  );
  if (
    CHALLENGE_DECKS.every((deck) => passedChallengeIds.has(deck.id))
  ) {
    unlocked.add('grand-master');
  }

  return CHALLENGE_BADGES.filter((b) => unlocked.has(b.id)).map((b) => b.id);
}

export function computeUnlockedLessonIds(history = []) {
  const passedIds = new Set(
    (history || [])
      .filter((entry) => entry.passed)
      .map((entry) => entry.challengeId),
  );

  return UNLOCKABLE_LESSONS.filter((lesson) =>
    passedIds.has(lesson.requiredChallengeId),
  ).map((lesson) => lesson.id);
}

export function deriveProgressSummary(history = []) {
  const totalPoints = history.reduce(
    (sum, item) => sum + (item.pointsEarned || 0),
    0,
  );
  const completedChallengeIds = Array.from(
    new Set(history.filter((item) => item.passed).map((item) => item.challengeId)),
  );
  const bestByChallenge = {};
  for (const item of history) {
    const prev = bestByChallenge[item.challengeId];
    if (!prev || item.accuracy > prev.accuracy) {
      bestByChallenge[item.challengeId] = item;
    }
  }

  return {
    totalPoints,
    levelInfo: getLevelInfo(totalPoints),
    unlockedBadgeIds: computeUnlockedBadgeIds(history),
    unlockedLessonIds: computeUnlockedLessonIds(history),
    completedChallengeIds,
    bestByChallenge,
  };
}
