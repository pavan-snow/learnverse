import { Icon } from './Icons';

export function WelcomeBanner({ user, onNavigate }) {
  return (
    <section className="lv-welcome-banner" aria-label="Welcome summary">
      <div className="lv-welcome-content">
        <div className="lv-welcome-pill">
          <span className="lv-pulse-dot" />
          <span>AI Spatial Workspace · Synced</span>
        </div>

        <h2 className="lv-welcome-title">
          Welcome back, <span>{user.name.split(' ')[0]}</span>
        </h2>

        <p className="lv-welcome-desc">
          You are <strong>14 minutes</strong> away from completing today&apos;s focus goal.
          Your next recommended spatial lab is <strong>Attention Head 3D Topology</strong>.
        </p>

        <div className="lv-welcome-actions">
          <button
            type="button"
            className="lv-btn lv-btn-primary"
            onClick={() => onNavigate('concept-explorer')}
          >
            <Icon name="cube" size={17} />
            <span>Resume 3D Explorer</span>
          </button>

          <button
            type="button"
            className="lv-btn lv-btn-secondary"
            onClick={() => onNavigate('upload-learning')}
          >
            <Icon name="upload" size={17} />
            <span>Upload Study Material</span>
          </button>
        </div>
      </div>

      <div className="lv-welcome-visual" aria-hidden="true">
        <div className="lv-orbit-stage">
          <div className="lv-orbit-ring ring-outer" />
          <div className="lv-orbit-ring ring-inner" />
          <div className="lv-orbit-core">
            <Icon name="sparkles" size={26} />
          </div>
          <div className="lv-orbit-chip chip-top">92.4% Mastery</div>
          <div className="lv-orbit-chip chip-bottom">{user.streakDays}d Streak</div>
        </div>
      </div>
    </section>
  );
}
