import { Icon } from './Icons';

export function ProgressCard({ track, onContinue }) {
  return (
    <article className="lv-card lv-progress-card">
      <div className="lv-progress-top">
        <span className={`lv-tag accent-${track.accent}`}>{track.category}</span>
        <span className="lv-progress-eta">{track.eta}</span>
      </div>

      <h3 className="lv-progress-title">{track.title}</h3>
      <p className="lv-progress-milestone">
        Next: <span>{track.nextMilestone}</span>
      </p>

      <div className="lv-progress-bar-wrap">
        <div className="lv-progress-bar-labels">
          <span>
            {track.completedLessons} of {track.totalLessons} lessons
          </span>
          <strong>{track.progress}%</strong>
        </div>
        <div className="lv-progress-track">
          <div
            className={`lv-progress-fill accent-${track.accent}`}
            style={{ width: `${track.progress}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        className="lv-btn lv-btn-ghost"
        onClick={() => onContinue(track.moduleId)}
      >
        <span>Continue Track</span>
        <Icon name="arrow-right" size={15} />
      </button>
    </article>
  );
}
