import { CHALLENGE_BADGES, CHALLENGE_DECKS } from '../data/challengesData.js';
import { supabase } from '../lib/supabaseClient.js';

const MATERIALS_PREFIX = 'learnverse_materials_v1_';
const ACTIVITY_PREFIX = 'learnverse_activity_v1_';

function safeKey(prefix, student) {
  const raw = student?.id || student?.email || student || 'guest';
  return `${prefix}${String(raw).toLowerCase().replace(/[^a-z0-9_-]/g, '_')}`;
}

function readJsonList(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonList(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function isSupabaseStudent(student) {
  return Boolean(supabase && student?.provider === 'supabase' && student?.id);
}

export const supabaseDataService = {
  isConnected: Boolean(supabase),

  // --------------------------------------------------------------------------
  // Quizzes & Questions (reads Supabase catalog if populated, falls back to local)
  // --------------------------------------------------------------------------
  async fetchQuizDecks() {
    if (!supabase) return CHALLENGE_DECKS;

    const { data: quizzes, error: qErr } = await supabase
      .from('quizzes')
      .select('*');

    if (qErr || !Array.isArray(quizzes) || quizzes.length === 0) {
      return CHALLENGE_DECKS;
    }

    const { data: questions, error: qsErr } = await supabase
      .from('quiz_questions')
      .select('*')
      .order('sort_order', { ascending: true });

    if (qsErr || !Array.isArray(questions) || questions.length === 0) {
      return CHALLENGE_DECKS;
    }

    return quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      category: quiz.category,
      difficulty: quiz.difficulty,
      duration: quiz.duration_label,
      description: quiz.description,
      completionBonus: quiz.completion_bonus,
      passThreshold: quiz.pass_threshold,
      unlockLessonId: quiz.unlock_lesson_id,
      accent:
        CHALLENGE_DECKS.find((d) => d.id === quiz.id)?.accent || 'blue',
      questions: questions
        .filter((item) => item.quiz_id === quiz.id)
        .map((item) => ({
          id: item.id,
          prompt: item.prompt,
          options: item.options,
          correctIndex: item.correct_index,
          points: item.points,
          explanation: item.explanation,
        })),
    }));
  },

  // --------------------------------------------------------------------------
  // Learning Materials + Learning Summaries (Module 2 PDFs)
  // --------------------------------------------------------------------------
  loadSavedMaterialsLocal(student) {
    return readJsonList(safeKey(MATERIALS_PREFIX, student));
  },

  async fetchSavedMaterials(student) {
    const localItems = this.loadSavedMaterialsLocal(student);
    if (!isSupabaseStudent(student)) return localItems;

    const { data, error } = await supabase
      .from('learning_materials')
      .select(
        'id, file_name, file_size_bytes, page_count, word_count, extracted_text, created_at, learning_summaries (id, is_sample_preview, summary_points, important_topics, simple_explanation, practice_questions, flashcards)',
      )
      .eq('student_id', student.id)
      .order('created_at', { ascending: false })
      .limit(15);

    if (error || !Array.isArray(data)) {
      return localItems;
    }

    const mapped = data.map((row) => ({
      id: row.id,
      fileName: row.file_name,
      fileSize: row.file_size_bytes,
      pageCount: row.page_count,
      wordCount: row.word_count,
      extractedText: row.extracted_text,
      createdAt: row.created_at,
      summary: row.learning_summaries?.[0] || null,
      source: 'supabase',
    }));

    writeJsonList(safeKey(MATERIALS_PREFIX, student), mapped);
    return mapped;
  },

  async saveLearningMaterialAndSummary(student, extracted, learningPack) {
    const localRecord = {
      id: `mat-${Date.now()}`,
      fileName: extracted.fileName,
      fileSize: extracted.fileSize,
      pageCount: extracted.pageCount,
      wordCount: extracted.wordCount,
      extractedText: extracted.text.slice(0, 12000),
      createdAt: new Date().toISOString(),
      summary: {
        isSamplePreview: Boolean(learningPack?.isSampleResponse),
        summaryPoints: learningPack?.summary || [],
        importantTopics: learningPack?.importantTopics || [],
        simpleExplanation: learningPack?.simpleExplanation || '',
        practiceQuestions: learningPack?.practiceQuestions || [],
        flashcards: learningPack?.flashcards || [],
      },
      source: isSupabaseStudent(student) ? 'supabase' : 'local',
    };

    const existing = this.loadSavedMaterialsLocal(student);
    writeJsonList(
      safeKey(MATERIALS_PREFIX, student),
      [localRecord, ...existing].slice(0, 15),
    );

    await this.logLearningActivity(student, {
      activityType: 'upload',
      title: `Extracted "${extracted.fileName}" (${extracted.pageCount} ${extracted.pageCount === 1 ? 'page' : 'pages'})`,
      moduleName: 'Upload-to-Learning AI',
      targetView: 'upload-learning',
      pointsDelta: 0,
    });

    if (!isSupabaseStudent(student)) {
      return { savedToSupabase: false, record: localRecord };
    }

    const { data: materialRow, error: matErr } = await supabase
      .from('learning_materials')
      .insert({
        student_id: student.id,
        file_name: extracted.fileName,
        file_size_bytes: extracted.fileSize,
        page_count: extracted.pageCount,
        word_count: extracted.wordCount,
        extracted_text: extracted.text,
      })
      .select('id')
      .single();

    if (matErr || !materialRow) {
      return { savedToSupabase: false, error: matErr?.message, record: localRecord };
    }

    const { error: sumErr } = await supabase
      .from('learning_summaries')
      .insert({
        student_id: student.id,
        material_id: materialRow.id,
        is_sample_preview: Boolean(learningPack?.isSampleResponse),
        summary_points: learningPack?.summary || [],
        important_topics: learningPack?.importantTopics || [],
        simple_explanation: learningPack?.simpleExplanation || '',
        practice_questions: learningPack?.practiceQuestions || [],
        flashcards: learningPack?.flashcards || [],
      });

    return {
      savedToSupabase: !sumErr,
      error: sumErr?.message,
      record: { ...localRecord, id: materialRow.id },
    };
  },

  // --------------------------------------------------------------------------
  // Quiz Attempts, Student Progress & Achievements (Module 3)
  // --------------------------------------------------------------------------
  async fetchQuizAttempts(student) {
    if (!isSupabaseStudent(student)) return null;

    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('*')
      .eq('student_id', student.id)
      .order('completed_at', { ascending: false })
      .limit(30);

    if (error || !Array.isArray(data)) return null;

    return data.map((row) => ({
      id: row.id,
      challengeId: row.quiz_id,
      challengeTitle: row.challenge_title,
      category: row.category,
      correctCount: row.correct_count,
      totalQuestions: row.total_questions,
      accuracy: row.accuracy,
      passed: row.passed,
      questionPoints: row.question_points,
      bonusPoints: row.bonus_points,
      pointsEarned: row.points_earned,
      completedAt: row.completed_at,
    }));
  },

  async saveQuizCompletion(student, attemptRecord, summary, answers = {}) {
    await this.logLearningActivity(student, {
      activityType: 'quiz',
      title: `Completed "${attemptRecord.challengeTitle}" (${attemptRecord.correctCount}/${attemptRecord.totalQuestions} · ${attemptRecord.accuracy}%)`,
      moduleName: `${attemptRecord.category} Challenge`,
      targetView: 'challenges',
      pointsDelta: attemptRecord.pointsEarned,
    });

    if (!isSupabaseStudent(student)) {
      return { savedToSupabase: false };
    }

    const { error: attemptErr } = await supabase.from('quiz_attempts').insert({
      student_id: student.id,
      quiz_id: attemptRecord.challengeId,
      challenge_title: attemptRecord.challengeTitle,
      category: attemptRecord.category,
      correct_count: attemptRecord.correctCount,
      total_questions: attemptRecord.totalQuestions,
      accuracy: attemptRecord.accuracy,
      passed: attemptRecord.passed,
      question_points: attemptRecord.questionPoints,
      bonus_points: attemptRecord.bonusPoints,
      points_earned: attemptRecord.pointsEarned,
      answers,
      completed_at: attemptRecord.completedAt,
    });

    const { error: progressErr } = await supabase
      .from('student_progress')
      .upsert(
        {
          student_id: student.id,
          total_points: summary.totalPoints,
          current_level: summary.levelInfo.level,
          level_title: summary.levelInfo.title,
          unlocked_lesson_ids: summary.unlockedLessonIds,
          completed_challenge_ids: summary.completedChallengeIds,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'student_id' },
      );

    if (summary.unlockedBadgeIds.length > 0) {
      const badgeRows = summary.unlockedBadgeIds.map((badgeId) => {
        const badgeMeta = CHALLENGE_BADGES.find((b) => b.id === badgeId);
        return {
          student_id: student.id,
          badge_id: badgeId,
          badge_title: badgeMeta?.title || badgeId,
        };
      });
      await supabase
        .from('achievements')
        .upsert(badgeRows, { onConflict: 'student_id,badge_id' });
    }

    return {
      savedToSupabase: !attemptErr && !progressErr,
      error: attemptErr?.message || progressErr?.message,
    };
  },

  async clearQuizCloudData(student) {
    if (!isSupabaseStudent(student)) return;
    await supabase.from('quiz_attempts').delete().eq('student_id', student.id);
    await supabase.from('achievements').delete().eq('student_id', student.id);
    await supabase
      .from('student_progress')
      .upsert(
        {
          student_id: student.id,
          total_points: 0,
          current_level: 1,
          level_title: 'Initiate',
          unlocked_lesson_ids: [],
          completed_challenge_ids: [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'student_id' },
      );
  },

  // --------------------------------------------------------------------------
  // Learning Activity Timeline (All Modules)
  // --------------------------------------------------------------------------
  loadLearningActivitiesLocal(student) {
    return readJsonList(safeKey(ACTIVITY_PREFIX, student));
  },

  async fetchLearningActivities(student) {
    const localItems = this.loadLearningActivitiesLocal(student);
    if (!isSupabaseStudent(student)) return localItems;

    const { data, error } = await supabase
      .from('learning_activity')
      .select('*')
      .eq('student_id', student.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error || !Array.isArray(data)) return localItems;

    const mapped = data.map((row) => ({
      id: row.id,
      activityType: row.activity_type,
      title: row.title,
      moduleName: row.module_name,
      targetView: row.target_view,
      pointsDelta: row.points_delta,
      createdAt: row.created_at,
    }));

    writeJsonList(safeKey(ACTIVITY_PREFIX, student), mapped);
    return mapped;
  },

  async logLearningActivity(
    student,
    { activityType, title, moduleName, targetView, pointsDelta = 0, metadata = {} },
  ) {
    const entry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      activityType,
      title,
      moduleName,
      targetView,
      pointsDelta,
      createdAt: new Date().toISOString(),
    };

    const existing = this.loadLearningActivitiesLocal(student);
    writeJsonList(
      safeKey(ACTIVITY_PREFIX, student),
      [entry, ...existing].slice(0, 20),
    );

    if (!isSupabaseStudent(student)) return entry;

    await supabase.from('learning_activity').insert({
      student_id: student.id,
      activity_type: activityType,
      title,
      module_name: moduleName,
      target_view: targetView,
      points_delta: pointsDelta,
      metadata,
    });

    return entry;
  },
};
