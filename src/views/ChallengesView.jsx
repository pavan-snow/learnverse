import { useEffect, useState } from 'react';
import { Icon } from '../components/Icons';
import { AchievementsPanel } from '../components/challenges/AchievementsPanel';
import { LessonUnlocksPanel } from '../components/challenges/LessonUnlocksPanel';
import { QuizHistoryPanel } from '../components/challenges/QuizHistoryPanel';
import { QuizRunner } from '../components/challenges/QuizRunner';
import {
  CHALLENGE_BADGES,
  CHALLENGE_CATEGORIES,
  CHALLENGE_DECKS,
  UNLOCKABLE_LESSONS,
} from '../data/challengesData';
import { LEADERBOARD_ENTRIES } from '../data/mockData';
import { challengeProgressService } from '../services/challengeProgressService';
import { supabaseDataService } from '../services/supabaseDataService';

export function ChallengesView({ user, onNavigate, onPointsChange }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [decks, setDecks] = useState(CHALLENGE_DECKS);
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [progress, setProgress] = useState(() =>
    challengeProgressService.loadProgress(user),
  );

  useEffect(() => {
    let active = true;
    if (!supabaseDataService.isConnected) return undefined;

    Promise.all([
      supabaseDataService.fetchQuizDecks(),
      challengeProgressService.syncFromSupabase(user),
    ]).then(([cloudDecks, cloudProgress]) => {
      if (!active) return;
      if (Array.isArray(cloudDecks) && cloudDecks.length > 0) {
        setDecks(cloudDecks);
      }
      if (cloudProgress) {
        setProgress(cloudProgress);
        onPointsChange?.(cloudProgress.totalPoints);
      }
    });

    return () => {
      active = false;
    };
  }, [user, onPointsChange]);

  const filteredDecks =
    selectedCategory === 'All'
      ? decks
      : decks.filter((deck) => deck.category === selectedCategory);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) || null;

  const handleCompleteChallenge = (evaluation, answers) => {
    const updated = challengeProgressService.recordAttempt(
      user,
      evaluation,
      answers,
    );
    setProgress(updated);
    onPointsChange?.(updated.totalPoints);
    return updated;
  };

  const handleResetProgress = () => {
    const cleared = challengeProgressService.clearProgress(user);
    setProgress(cleared);
    onPointsChange?.(0);
  };

  const leaderboard = LEADERBOARD_ENTRIES.map((entry) =>
    entry.isUser
      ? {
          ...entry,
          name: `${user.name} (You)`,
          xp: user.xp,
        }
      : entry,
  );

  return (
    <div className="lv-view-stack">
      <section className="lv-stats-grid" aria-label="Challenge stats summary">
        <article className="lv-card lv-stat-card accent-blue">
          <div className="lv-stat-top">
            <span className="lv-stat-label">Challenge Points</span>
            <span className="lv-stat-icon accent-blue">
              <Icon name="sparkles" size={18} />
            </span>
          </div>
          <div className="lv-stat-value">{progress.totalPoints.toLocaleString()}</div>
          <div className="lv-stat-delta">
            {user?.provider === 'supabase'
              ? 'Synced with Supabase progress'
              : 'Saved across completed quizzes'}
          </div>
        </article>

        <article className="lv-card lv-stat-card accent-purple">
          <div className="lv-stat-top">
            <span className="lv-stat-label">Challenge Level</span>
            <span className="lv-stat-icon accent-purple">
              <Icon name="award" size={18} />
            </span>
          </div>
          <div className="lv-stat-value">Lvl {progress.levelInfo.level}</div>
          <div className="lv-stat-delta">{progress.levelInfo.title}</div>
        </article>

        <article className="lv-card lv-stat-card accent-cyan">
          <div className="lv-stat-top">
            <span className="lv-stat-label">Badges Earned</span>
            <span className="lv-stat-icon accent-cyan">
              <Icon name="trophy" size={18} />
            </span>
          </div>
          <div className="lv-stat-value">
            {progress.unlockedBadgeIds.length} / {CHALLENGE_BADGES.length}
          </div>
          <div className="lv-stat-delta">Milestone achievements</div>
        </article>

        <article className="lv-card lv-stat-card accent-violet">
          <div className="lv-stat-top">
            <span className="lv-stat-label">Lessons Unlocked</span>
            <span className="lv-stat-icon accent-violet">
              <Icon name="unlock" size={18} />
            </span>
          </div>
          <div className="lv-stat-value">
            {progress.unlockedLessonIds.length} / {UNLOCKABLE_LESSONS.length}
          </div>
          <div className="lv-stat-delta">Pass quizzes (50%+) to unlock</div>
        </article>
      </section>

      {activeDeck ? (
        <QuizRunner
          key={activeDeck.id}
          deck={activeDeck}
          onComplete={handleCompleteChallenge}
          onExit={() => setActiveDeckId(null)}
          onNavigate={onNavigate}
        />
      ) : (
        <section aria-label="Challenge decks by category">
          <div className="lv-filter-bar">
            <div className="lv-chip-group" role="tablist" aria-label="Filter challenges by category">
              {CHALLENGE_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  className={`lv-filter-chip ${selectedCategory === category ? 'is-active' : ''}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <span className="lv-card-sub">
              Showing {filteredDecks.length}{' '}
              {filteredDecks.length === 1 ? 'challenge' : 'challenges'}
            </span>
          </div>

          <div className="lv-challenges-grid lv-mt-sm">
            {filteredDecks.map((deck) => {
              const best = progress.bestByChallenge[deck.id];
              const maxPoints =
                deck.questions.reduce((sum, q) => sum + (q.points || 25), 0) +
                (deck.completionBonus || 0);

              return (
                <article
                  key={deck.id}
                  className={`lv-card lv-challenge-card accent-${deck.accent}`}
                >
                  <div className="lv-challenge-top">
                    <span className={`lv-tag accent-${deck.accent}`}>
                      {deck.category}
                    </span>
                    <span className="lv-xp-badge accent-cyan">
                      Up to {maxPoints} pts
                    </span>
                  </div>

                  <h3>{deck.title}</h3>
                  <p className="lv-challenge-desc">{deck.description}</p>

                  <p className="lv-challenge-meta">
                    {deck.questions.length} questions · {deck.difficulty} ·{' '}
                    {deck.duration}
                  </p>

                  <div className="lv-challenge-foot">
                    <span>
                      {best
                        ? `Best: ${best.accuracy}% (${best.correctCount}/${best.totalQuestions})`
                        : 'Not attempted yet'}
                    </span>
                    <button
                      type="button"
                      className="lv-btn lv-btn-primary"
                      onClick={() => setActiveDeckId(deck.id)}
                    >
                      <span>{best ? 'Retake Quiz' : 'Start Challenge'}</span>
                      <Icon name="arrow-right" size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <div className="lv-lower-grid">
        <AchievementsPanel
          levelInfo={progress.levelInfo}
          unlockedBadgeIds={progress.unlockedBadgeIds}
        />
        <LessonUnlocksPanel
          unlockedLessonIds={progress.unlockedLessonIds}
          onNavigate={onNavigate}
        />
      </div>

      <div className="lv-lower-grid">
        <QuizHistoryPanel
          history={progress.history}
          onResetProgress={handleResetProgress}
          isSupabaseReady={
            challengeProgressService.isSupabaseReady &&
            user?.provider === 'supabase'
          }
        />

        <section className="lv-card lv-leaderboard-card" aria-label="Cohort standings">
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Global Cohort Standings</h2>
              <p className="lv-card-sub">Weekly spatial challenge XP rankings</p>
            </div>
          </div>

          <ul className="lv-leaderboard-list">
            {leaderboard.map((entry) => (
              <li
                key={entry.rank}
                className={`lv-leader-row ${entry.isUser ? 'is-user' : ''}`}
              >
                <span className="lv-leader-rank">#{entry.rank}</span>
                <div className="lv-leader-info">
                  <strong>{entry.name}</strong>
                  <span>{entry.track}</span>
                </div>
                <span className="lv-leader-xp">
                  {entry.xp.toLocaleString()} XP
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
