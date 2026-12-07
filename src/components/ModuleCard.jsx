import { Icon } from './Icons';

export function ModuleCard({ module, onLaunch }) {
  return (
    <article className={`lv-card lv-module-card accent-${module.accent}`}>
      <div className="lv-module-header">
        <div className={`lv-module-icon accent-${module.accent}`}>
          <Icon name={module.icon} size={22} />
        </div>
        <span className={`lv-tag accent-${module.accent}`}>{module.tag}</span>
      </div>

      <div className="lv-module-body">
        <span className="lv-module-subtitle">{module.subtitle}</span>
        <h3 className="lv-module-title">{module.title}</h3>
        <p className="lv-module-desc">{module.description}</p>
      </div>

      <div className="lv-module-meta">
        <div className="lv-module-stat-row">
          <span>{module.statLabel}</span>
          <span>{module.progress}%</span>
        </div>
        <div className="lv-progress-track">
          <div
            className={`lv-progress-fill accent-${module.accent}`}
            style={{ width: `${module.progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        className="lv-module-cta"
        onClick={() => onLaunch(module.id)}
      >
        <span>{module.cta}</span>
        <Icon name="arrow-right" size={16} />
      </button>
    </article>
  );
}
