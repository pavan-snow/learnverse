import { useState } from 'react';
import { Icon } from '../components/Icons';

export function PreferencesView({ user, dailyGoal, onChangeDailyGoal }) {
  const [spatialHints, setSpatialHints] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <div className="lv-view-stack">
      <div className="lv-pref-grid">
        <section className="lv-card">
          <div className="lv-pref-profile">
            <div className="lv-avatar lv-avatar-lg">{user.initials}</div>
            <div>
              <h2 className="lv-card-title">{user.name}</h2>
              <p className="lv-card-sub">{user.role}</p>
              <span className="lv-tag accent-blue lv-mt-sm">{user.level}</span>
            </div>
          </div>

          <div className="lv-pref-stats">
            <div>
              <span>Total XP</span>
              <strong>{user.xp.toLocaleString()}</strong>
            </div>
            <div>
              <span>Active Streak</span>
              <strong>{user.streakDays} Days</strong>
            </div>
            <div>
              <span>Today&apos;s Focus</span>
              <strong>{user.completedTodayMinutes} min</strong>
            </div>
          </div>
        </section>

        <form className="lv-card lv-pref-form" onSubmit={handleSave}>
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Workspace Preferences</h2>
              <p className="lv-card-sub">Customize your daily learning target and interface alerts</p>
            </div>
          </div>

          <label className="lv-slider-field">
            <span>Daily Focus Goal ({dailyGoal} minutes/day)</span>
            <input
              type="range"
              min="20"
              max="120"
              step="10"
              value={dailyGoal}
              onChange={(e) => onChangeDailyGoal(Number(e.target.value))}
            />
          </label>

          <label className="lv-toggle-row">
            <div>
              <strong>3D Spatial HUD Overlays</strong>
              <span>Show node counts and orientation angles inside 3D Concept Explorer</span>
            </div>
            <input
              type="checkbox"
              checked={spatialHints}
              onChange={(e) => setSpatialHints(e.target.checked)}
            />
          </label>

          <label className="lv-toggle-row">
            <div>
              <strong>Daily Streak & Challenge Reminders</strong>
              <span>Highlight upcoming flashcards and live challenges in notifications</span>
            </div>
            <input
              type="checkbox"
              checked={streakAlerts}
              onChange={(e) => setStreakAlerts(e.target.checked)}
            />
          </label>

          <label className="lv-toggle-row">
            <div>
              <strong>Subtle Motion Mode</strong>
              <span>Minimize orbital animations in the dashboard hero</span>
            </div>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
          </label>

          <div className="lv-pref-actions">
            <button type="submit" className="lv-btn lv-btn-primary">
              <Icon name="check" size={16} />
              <span>Save Preferences</span>
            </button>
            {savedNotice && (
              <span className="lv-save-toast">Preferences updated for this session</span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
