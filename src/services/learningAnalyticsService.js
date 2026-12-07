import { CHALLENGE_DECKS } from '../data/challengesData.js';
import {
  INTELLIGENCE_METRICS,
  PROGRESS_TRACKS,
  RECENT_ACTIVITIES,
  USER_PROFILE,
} from '../data/mockData.js';
import { SUPABASE_CONFIG } from '../lib/supabaseConfig.js';
import { challengeProgressService } from './challengeProgressService.js';
import { supabaseDataService } from './supabaseDataService.js';

const SAMPLE_TOPIC_BASELINES = {
  Science: 82,
  Mathematics: 68,
  Physics: 64,
  'Computer Science': 86,
};

const SAMPLE_IMPROVEMENT_BASELINE = [
  { label: 'Sample Wk 1', score: 66, source: 'sample' },
  { label: 'Sample Wk 2', score: 71, source: 'sample' },
  { label: 'Sample Wk 3', score: 75, source: 'sample' },
  { label: 'Sample Wk 4', score: 79, source: 'sample' },
];

function formatDurationMinutes(totalMinutes) {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = Math.round(totalMinutes % 60);
  if (hrs <= 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

function getTargetViewForTopic(topic) {
  switch (topic) {
    case 'Science':
    case 'Physics':
      return 'concept-explorer';
    case 'Computer Science':
      return 'upload-learning';
    case 'Mathematics':
    default:
      return 'challenges';
  }
}

export const learningAnalyticsService = {
  isSupabaseReady: SUPABASE_CONFIG.isConfigured,

  // Future Supabase integration hook:
  // When SUPABASE_CONFIG.isConfigured is true, fetch aggregated rows from:
  // - `challenge_attempts` (quiz scores & topic accuracy)
  // - `lesson_progress` (completed lessons)
  // - `study_sessions` (tracked learning minutes)
  async syncCloudAnalytics(student) {
    await Promise.all([
      challengeProgressService.syncFromSupabase(student),
      supabaseDataService.fetchLearningActivities(student),
      supabaseDataService.fetchSavedMaterials(student),
    ]);
    return this.getStudentAnalytics(student);
  },

  getStudentAnalytics(student) {
    const challengeProgress = challengeProgressService.loadProgress(student);
    const savedHistory = challengeProgress.history || [];
    const savedMaterials = supabaseDataService.loadSavedMaterialsLocal(student);
    const trackedActivities = supabaseDataService.loadLearningActivitiesLocal(student);
    const hasSavedQuizzes = savedHistory.length > 0;

    // 1. Total lessons completed (sample track baseline + live unlocked lessons)
    const sampleCompletedLessons = PROGRESS_TRACKS.reduce(
      (sum, track) => sum + (track.completedLessons || 0),
      0,
    );
    const sampleTotalLessons = PROGRESS_TRACKS.reduce(
      (sum, track) => sum + (track.totalLessons || 0),
      0,
    );
    const unlockedFromChallenges = challengeProgress.unlockedLessonIds.length;
    const totalLessonsCompleted = sampleCompletedLessons + unlockedFromChallenges;

    // 2. Quiz scores & average performance
    const sampleScores = Object.values(SAMPLE_TOPIC_BASELINES);
    const sampleAverage = Math.round(
      sampleScores.reduce((a, b) => a + b, 0) / sampleScores.length,
    );

    const savedAverage = hasSavedQuizzes
      ? Math.round(
          savedHistory.reduce((sum, item) => sum + (item.accuracy || 0), 0) /
            savedHistory.length,
        )
      : null;

    const averageQuizScore = hasSavedQuizzes ? savedAverage : sampleAverage;

    // 3. Learning time from tracked activity (weekly baseline + live today minutes + 6 min per saved quiz)
    const weeklySampleMinutes = INTELLIGENCE_METRICS.weeklyHours.map((entry) => ({
      day: entry.day,
      minutes: Math.round(entry.hours * 60),
      source: 'sample',
    }));

    const liveQuizMinutes = savedHistory.length * 6;
    const todayLiveMinutes =
      (student?.completedTodayMinutes ?? USER_PROFILE.completedTodayMinutes) +
      liveQuizMinutes;

    const weeklyLearningTime = weeklySampleMinutes.map((entry, idx) =>
      idx === weeklySampleMinutes.length - 1
        ? {
            ...entry,
            minutes: todayLiveMinutes,
            source: hasSavedQuizzes ? 'hybrid' : 'sample',
          }
        : entry,
    );

    const totalWeeklyMinutes = weeklyLearningTime.reduce(
      (sum, item) => sum + item.minutes,
      0,
    );

    // 4. Improvement over time (chronological saved attempts, supplemented with sample baseline if < 2 saved)
    const chronologicalSaved = [...savedHistory]
      .reverse()
      .map((attempt, index) => ({
        label: `Quiz #${index + 1}`,
        score: attempt.accuracy,
        category: attempt.category,
        source: 'saved',
      }));

    let improvementSeries;
    let improvementSource;

    if (chronologicalSaved.length >= 2) {
      improvementSeries = chronologicalSaved;
      improvementSource = 'saved';
    } else if (chronologicalSaved.length === 1) {
      improvementSeries = [
        ...SAMPLE_IMPROVEMENT_BASELINE,
        { ...chronologicalSaved[0], label: 'Latest Quiz' },
      ];
      improvementSource = 'hybrid';
    } else {
      improvementSeries = SAMPLE_IMPROVEMENT_BASELINE;
      improvementSource = 'sample';
    }

    const firstScore = improvementSeries[0]?.score ?? 0;
    const latestScore =
      improvementSeries[improvementSeries.length - 1]?.score ?? 0;
    const improvementDelta = latestScore - firstScore;

    // 5. Topic-wise performance (Science, Mathematics, Physics, Computer Science)
    const categories = ['Science', 'Mathematics', 'Physics', 'Computer Science'];
    const topicPerformance = categories.map((topic) => {
      const attempts = savedHistory.filter((item) => item.category === topic);
      const deck = CHALLENGE_DECKS.find((d) => d.category === topic);

      if (attempts.length > 0) {
        const avg = Math.round(
          attempts.reduce((sum, a) => sum + a.accuracy, 0) / attempts.length,
        );
        const latest = attempts[0].accuracy;
        return {
          topic,
          score: avg,
          latestScore: latest,
          attemptsCount: attempts.length,
          source: 'saved',
          needsPractice: avg < 75,
          reason:
            avg < 75
              ? `Saved quiz average is ${avg}% (below 75% target). Retake "${deck?.title || topic}" to strengthen recall.`
              : `Strong saved accuracy (${avg}% across ${attempts.length} ${attempts.length === 1 ? 'attempt' : 'attempts'}).`,
          targetView: getTargetViewForTopic(topic),
        };
      }

      const baseline = SAMPLE_TOPIC_BASELINES[topic] ?? 75;
      return {
        topic,
        score: baseline,
        latestScore: baseline,
        attemptsCount: 0,
        source: 'sample',
        needsPractice: baseline < 75,
        reason:
          baseline < 75
            ? `Sample baseline (${baseline}%) flags this topic for practice. Complete the ${topic} challenge to record real mastery.`
            : `Sample baseline (${baseline}%). Take the ${topic} challenge to replace this baseline with real quiz data.`,
        targetView: getTargetViewForTopic(topic),
      };
    });

    // 6. Topics needing more practice (scores < 75%, or lowest-scoring topics if all >= 75%)
    const belowTarget = topicPerformance
      .filter((t) => t.needsPractice)
      .sort((a, b) => a.score - b.score);

    const practiceRecommendations =
      belowTarget.length > 0
        ? belowTarget
        : [...topicPerformance]
            .sort((a, b) => a.score - b.score)
            .slice(0, 2)
            .map((t) => ({
              ...t,
              reason: `Lowest relative score (${t.score}%). A quick review keeps ${t.topic} sharp.`,
            }));

    // 7. Recent learning activity (tracked activity + saved quizzes + clearly labelled sample activities)
    const liveTrackedActivities =
      trackedActivities.length > 0
        ? trackedActivities.slice(0, 5).map((act) => ({
            id: act.id,
            title: act.title,
            module: act.moduleName,
            time: new Date(act.createdAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            badge:
              act.pointsDelta > 0
                ? `+${act.pointsDelta} pts`
                : act.activityType === 'upload'
                  ? 'Saved PDF'
                  : 'Tracked',
            source: 'saved',
            targetView: act.targetView || 'dashboard',
          }))
        : savedHistory.slice(0, 5).map((attempt) => ({
            id: attempt.id,
            title: `Completed "${attempt.challengeTitle}" (${attempt.correctCount}/${attempt.totalQuestions} · ${attempt.accuracy}%)`,
            module: `${attempt.category} Challenge`,
            time: new Date(attempt.completedAt).toLocaleString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            badge: `+${attempt.pointsEarned} pts`,
            source: 'saved',
            targetView: 'challenges',
          }));

    const sampleActivities = RECENT_ACTIVITIES.map((act) => ({
      id: act.id,
      title: act.title,
      module: act.module,
      time: act.time,
      badge: act.xp,
      source: 'sample',
      targetView: act.targetView,
    }));

    const recentActivities = [...liveTrackedActivities, ...sampleActivities].slice(0, 6);

    return {
      hasSavedQuizzes,
      savedMaterialsCount: savedMaterials.length,
      summaryKpis: {
        totalLessonsCompleted,
        sampleTotalLessons,
        unlockedFromChallenges,
        averageQuizScore,
        quizAttemptsCount: savedHistory.length,
        quizSource: hasSavedQuizzes ? 'saved' : 'sample',
        totalWeeklyMinutes,
        learningTimeFormatted: formatDurationMinutes(totalWeeklyMinutes),
        todayLiveMinutes,
        improvementDelta,
        improvementSource,
        totalChallengePoints: challengeProgress.totalPoints,
        levelInfo: challengeProgress.levelInfo,
      },
      improvementSeries,
      weeklyLearningTime,
      topicPerformance,
      practiceRecommendations,
      recentActivities,
      savedQuizHistory: savedHistory.slice(0, 5),
    };
  },
};
