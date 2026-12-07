import { Icon } from '../Icons';

export function QuizHistoryPanel({ history, onResetProgress, isSupabaseReady }) {
  return (
    <section className="lv-card" aria-label="Quiz history">
      <div className="lv-card-head">
        <div>
          <h2 className="lv-card-title">Quiz History</h2>
          <p className="lv-card-sub">
            {isSupabaseReady
              ? 'Synced challenge attempts'
              : 'Saved locally in your browser (Supabase-ready schema)'}
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            className="lv-text-btn"
            onClick={onResetProgress}
          >
            Reset Progress
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="lv-history-empty">
          <Icon name="trophy" size={24} />
          <p>
            No completed challenges yet. Start any category quiz above to record
            your first score, earn points, and unlock lessons.
          </p>
        </div>
      ) : (
        <ul className="lv-history-list">
          {history.map((entry) => (
            <li key={entry.id} className="lv-history-row">
              <div className="lv-history-main">
                <strong>{entry.challengeTitle}</strong>
                <span>
                  {entry.category} ·{' '}
                  {new Date(entry.completedAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className="lv-history-stats">
                <span className={`lv-tag ${entry.passed ? 'accent-cyan' : 'accent-purple'}`}>
                  {entry.correctCount}/{entry.totalQuestions} ({entry.accuracy}%)
                </span>
                <span className="lv-xp-badge accent-blue">
                  +{entry.pointsEarned} pts
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
