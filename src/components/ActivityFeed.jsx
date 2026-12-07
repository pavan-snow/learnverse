import { Icon } from './Icons';

export function ActivityFeed({ activities, onSelectActivity }) {
  return (
    <section className="lv-card lv-activity-card" aria-label="Recent learning activities">
      <div className="lv-card-head">
        <div>
          <h3 className="lv-card-title">Recent Activities</h3>
          <p className="lv-card-sub">Your latest spatial & AI study milestones</p>
        </div>
      </div>

      <ul className="lv-activity-list">
        {activities.map((activity) => (
          <li key={activity.id}>
            <button
              type="button"
              className="lv-activity-item"
              onClick={() => onSelectActivity(activity.targetView)}
            >
              <span className={`lv-activity-dot accent-${activity.accent}`} />
              <div className="lv-activity-info">
                <p className="lv-activity-title">{activity.title}</p>
                <div className="lv-activity-meta">
                  <span>{activity.module}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activity.time}</span>
                </div>
              </div>
              <span className={`lv-xp-badge accent-${activity.accent}`}>
                {activity.xp}
              </span>
              <Icon name="arrow-right" size={15} className="lv-activity-arrow" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
