import { CHALLENGE_BADGES } from '../../data/challengesData';
import { Icon } from '../Icons';

export function AchievementsPanel({ levelInfo, unlockedBadgeIds }) {
  return (
    <section className="lv-card" aria-label="Points, level, and achievements">
      <div className="lv-card-head">
        <div>
          <span className="lv-tag accent-purple">
            Level {levelInfo.level} · {levelInfo.title}
          </span>
          <h2 className="lv-card-title lv-mt-sm">Points, Level & Badges</h2>
          <p className="lv-card-sub">
            {levelInfo.nextLevel
              ? `${levelInfo.pointsToNext} pts until Level ${levelInfo.nextLevel.level} (${levelInfo.nextLevel.title})`
              : 'Maximum academy tier reached!'}
          </p>
        </div>
        <span className="lv-xp-badge accent-cyan">
          {levelInfo.totalPoints.toLocaleString()} pts
        </span>
      </div>

      <div className="lv-level-progress">
        <div className="lv-progress-bar-labels">
          <span>Level {levelInfo.level} Progress</span>
          <strong>{levelInfo.progressPercent}%</strong>
        </div>
        <div className="lv-progress-track">
          <div
            className="lv-progress-fill accent-purple"
            style={{ width: `${levelInfo.progressPercent}%` }}
          />
        </div>
      </div>

      <div className="lv-badges-grid">
        {CHALLENGE_BADGES.map((badge) => {
          const earned = unlockedBadgeIds.includes(badge.id);
          return (
            <article
              key={badge.id}
              className={`lv-badge-tile ${earned ? 'is-earned' : 'is-locked'}`}
            >
              <span className={`lv-stat-icon accent-${badge.accent}`}>
                <Icon name={earned ? badge.icon : 'lock'} size={17} />
              </span>
              <div>
                <strong>{badge.title}</strong>
                <p>{badge.description}</p>
              </div>
              <span className={`lv-badge-state ${earned ? 'ok' : ''}`}>
                {earned ? 'Earned' : 'Locked'}
              </span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
