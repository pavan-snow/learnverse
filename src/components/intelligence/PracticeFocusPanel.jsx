import { Icon } from '../Icons';

export function PracticeFocusPanel({ recommendations, onNavigate }) {
  return (
    <section className="lv-card" aria-label="Topics needing more practice">
      <div className="lv-card-head">
        <div>
          <h2 className="lv-card-title">Needs More Practice</h2>
          <p className="lv-card-sub">
            Topics prioritized by accuracy below 75% or lowest mastery score
          </p>
        </div>
        <span className="lv-tag accent-purple">
          {recommendations.length} Focus{' '}
          {recommendations.length === 1 ? 'Area' : 'Areas'}
        </span>
      </div>

      <div className="lv-rec-list">
        {recommendations.map((item) => (
          <article key={item.topic} className="lv-rec-item">
            <div className="lv-rec-item-head">
              <h3>{item.topic}</h3>
              <span className={`lv-tag ${item.needsPractice ? 'accent-purple' : 'accent-blue'}`}>
                {item.score}% · {item.source === 'saved' ? 'Saved' : 'Sample'}
              </span>
            </div>
            <p>{item.reason}</p>
            <div className="lv-rec-actions">
              <button
                type="button"
                className="lv-btn lv-btn-primary"
                onClick={() => onNavigate('challenges')}
              >
                <Icon name="trophy" size={15} />
                <span>Practice Quiz</span>
              </button>
              <button
                type="button"
                className="lv-btn lv-btn-secondary"
                onClick={() => onNavigate(item.targetView)}
              >
                <span>Review Module</span>
                <Icon name="arrow-right" size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
