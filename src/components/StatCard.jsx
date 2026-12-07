import { Icon } from './Icons';

export function StatCard({ stat }) {
  return (
    <article className={`lv-card lv-stat-card accent-${stat.accent}`}>
      <div className="lv-stat-top">
        <span className="lv-stat-label">{stat.label}</span>
        <span className={`lv-stat-icon accent-${stat.accent}`}>
          <Icon name={stat.icon} size={18} />
        </span>
      </div>
      <div className="lv-stat-value">{stat.value}</div>
      <div className={`lv-stat-delta trend-${stat.trend}`}>{stat.delta}</div>
    </article>
  );
}
