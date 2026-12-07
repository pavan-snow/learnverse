import { Icon } from '../Icons';

export function RecentLearningTimeline({
  recentActivities,
  savedQuizHistory,
  onNavigate,
}) {
  return (
    <div className="lv-lower-grid">
      <section className="lv-card" aria-label="Recent learning activity">
        <div className="lv-card-head">
          <div>
            <h2 className="lv-card-title">Recent Learning Activity</h2>
            <p className="lv-card-sub">
              Saved quiz completions paired with clearly labelled sample activity
            </p>
          </div>
        </div>

        <ul className="lv-activity-list">
          {recentActivities.map((act) => (
            <li key={act.id}>
              <button
                type="button"
                className="lv-activity-item"
                onClick={() => onNavigate(act.targetView)}
              >
                <span
                  className={`lv-activity-dot ${act.source === 'saved' ? 'accent-cyan' : 'accent-purple'}`}
                />
                <div className="lv-activity-info">
                  <p className="lv-activity-title">{act.title}</p>
                  <div className="lv-activity-meta">
                    <span>{act.module}</span>
                    <span aria-hidden="true">·</span>
                    <span>{act.time}</span>
                    <span aria-hidden="true">·</span>
                    <span className="lv-source-inline">
                      {act.source === 'saved' ? 'Saved Data' : 'Sample Activity'}
                    </span>
                  </div>
                </div>
                <span
                  className={`lv-xp-badge ${act.source === 'saved' ? 'accent-cyan' : 'accent-violet'}`}
                >
                  {act.badge}
                </span>
                <Icon name="arrow-right" size={15} className="lv-activity-arrow" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="lv-card" aria-label="Quiz scores breakdown">
        <div className="lv-card-head">
          <div>
            <h2 className="lv-card-title">Recent Quiz Scores</h2>
            <p className="lv-card-sub">
              {savedQuizHistory.length > 0
                ? 'Your latest saved Virtual Learning Challenge scores'
                : 'Complete a challenge to record live quiz scores here'}
            </p>
          </div>
          <button
            type="button"
            className="lv-text-btn"
            onClick={() => onNavigate('challenges')}
          >
            Open Quizzes
          </button>
        </div>

        {savedQuizHistory.length === 0 ? (
          <div className="lv-history-empty">
            <Icon name="trophy" size={24} />
            <p>
              No saved quiz scores yet. Once you submit a quiz in{' '}
              <strong>Virtual Learning Challenges</strong>, your real scores and
              improvement curve update automatically here.
            </p>
            <button
              type="button"
              className="lv-btn lv-btn-secondary"
              onClick={() => onNavigate('challenges')}
            >
              <span>Take a Challenge</span>
              <Icon name="arrow-right" size={15} />
            </button>
          </div>
        ) : (
          <ul className="lv-history-list">
            {savedQuizHistory.map((item) => (
              <li key={item.id} className="lv-history-row">
                <div className="lv-history-main">
                  <strong>{item.challengeTitle}</strong>
                  <span>{item.category}</span>
                </div>
                <div className="lv-history-stats">
                  <span className={`lv-tag ${item.passed ? 'accent-cyan' : 'accent-purple'}`}>
                    {item.correctCount}/{item.totalQuestions} ({item.accuracy}%)
                  </span>
                  <span className="lv-xp-badge accent-blue">
                    +{item.pointsEarned} pts
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
