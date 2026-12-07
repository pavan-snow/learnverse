import { Icon } from '../Icons';

export function AnalyticsKpiStrip({ kpis }) {
  return (
    <section className="lv-stats-grid" aria-label="Student analytics summary">
      <article className="lv-card lv-stat-card accent-blue">
        <div className="lv-stat-top">
          <span className="lv-stat-label">Total Lessons Completed</span>
          <span className="lv-stat-icon accent-blue">
            <Icon name="library" size={18} />
          </span>
        </div>
        <div className="lv-stat-value">{kpis.totalLessonsCompleted}</div>
        <div className="lv-stat-delta">
          {kpis.unlockedFromChallenges > 0
            ? `${kpis.unlockedFromChallenges} unlocked via challenges + sample tracks`
            : `Sample baseline across ${kpis.sampleTotalLessons} track lessons`}
        </div>
      </article>

      <article className="lv-card lv-stat-card accent-purple">
        <div className="lv-stat-top">
          <span className="lv-stat-label">Average Quiz Performance</span>
          <span className="lv-stat-icon accent-purple">
            <Icon name="trophy" size={18} />
          </span>
        </div>
        <div className="lv-stat-value">{kpis.averageQuizScore}%</div>
        <div className="lv-stat-delta">
          {kpis.quizSource === 'saved'
            ? `Live saved avg (${kpis.quizAttemptsCount} ${kpis.quizAttemptsCount === 1 ? 'quiz' : 'quizzes'})`
            : 'Sample baseline (complete a quiz for live score)'}
        </div>
      </article>

      <article className="lv-card lv-stat-card accent-cyan">
        <div className="lv-stat-top">
          <span className="lv-stat-label">Tracked Learning Time</span>
          <span className="lv-stat-icon accent-cyan">
            <Icon name="clock" size={18} />
          </span>
        </div>
        <div className="lv-stat-value">{kpis.learningTimeFormatted}</div>
        <div className="lv-stat-delta">
          Includes {kpis.todayLiveMinutes} min tracked today
        </div>
      </article>

      <article className="lv-card lv-stat-card accent-violet">
        <div className="lv-stat-top">
          <span className="lv-stat-label">Improvement Over Time</span>
          <span className="lv-stat-icon accent-violet">
            <Icon name="chart" size={18} />
          </span>
        </div>
        <div className="lv-stat-value">
          {kpis.improvementDelta >= 0
            ? `+${kpis.improvementDelta}%`
            : `${kpis.improvementDelta}%`}
        </div>
        <div className="lv-stat-delta">
          {kpis.improvementSource === 'saved'
            ? 'Based on saved quiz progression'
            : kpis.improvementSource === 'hybrid'
              ? 'Hybrid: sample baseline + latest saved quiz'
              : 'Sample 4-week baseline trend'}
        </div>
      </article>
    </section>
  );
}
