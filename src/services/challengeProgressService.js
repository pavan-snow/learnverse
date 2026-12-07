import { SUPABASE_CONFIG } from '../lib/supabaseConfig.js';
import { deriveProgressSummary } from '../utils/challengeGamification.js';
import { supabaseDataService } from './supabaseDataService.js';

const STORAGE_PREFIX = 'learnverse_challenges_v1_';

function resolveStudentKey(studentOrId) {
  if (!studentOrId) return 'guest';
  if (typeof studentOrId === 'object') {
    return studentOrId.id || studentOrId.email || 'guest';
  }
  return studentOrId;
}

function getStorageKey(studentOrId = 'guest') {
  const safeId = String(resolveStudentKey(studentOrId))
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  return `${STORAGE_PREFIX}${safeId}`;
}

function readLocalHistory(studentOrId) {
  try {
    const raw = localStorage.getItem(getStorageKey(studentOrId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(studentOrId, history) {
  localStorage.setItem(getStorageKey(studentOrId), JSON.stringify(history));
}

export const challengeProgressService = {
  isSupabaseReady: SUPABASE_CONFIG.isConfigured,

  loadProgress(studentOrId) {
    const history = readLocalHistory(studentOrId);
    return {
      history,
      ...deriveProgressSummary(history),
    };
  },

  async syncFromSupabase(student) {
    const cloudAttempts = await supabaseDataService.fetchQuizAttempts(student);
    if (!Array.isArray(cloudAttempts)) {
      return this.loadProgress(student);
    }
    writeLocalHistory(student, cloudAttempts);
    return {
      history: cloudAttempts,
      ...deriveProgressSummary(cloudAttempts),
    };
  },

  recordAttempt(studentOrId, evaluation, answers = {}) {
    const prevHistory = readLocalHistory(studentOrId);
    const prevSummary = deriveProgressSummary(prevHistory);

    const attemptRecord = {
      id: `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...evaluation,
      completedAt: new Date().toISOString(),
    };

    const nextHistory = [attemptRecord, ...prevHistory].slice(0, 30);
    writeLocalHistory(studentOrId, nextHistory);
    const nextSummary = deriveProgressSummary(nextHistory);

    const newlyUnlockedBadges = nextSummary.unlockedBadgeIds.filter(
      (id) => !prevSummary.unlockedBadgeIds.includes(id),
    );
    const newlyUnlockedLessons = nextSummary.unlockedLessonIds.filter(
      (id) => !prevSummary.unlockedLessonIds.includes(id),
    );

    if (typeof studentOrId === 'object' && studentOrId !== null) {
      void supabaseDataService.saveQuizCompletion(
        studentOrId,
        attemptRecord,
        nextSummary,
        answers,
      );
    }

    return {
      attempt: attemptRecord,
      history: nextHistory,
      newlyUnlockedBadges,
      newlyUnlockedLessons,
      ...nextSummary,
    };
  },

  clearProgress(studentOrId) {
    localStorage.removeItem(getStorageKey(studentOrId));
    if (typeof studentOrId === 'object' && studentOrId !== null) {
      void supabaseDataService.clearQuizCloudData(studentOrId);
    }
    return {
      history: [],
      ...deriveProgressSummary([]),
    };
  },
};
