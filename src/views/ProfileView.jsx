import { useState } from 'react';
import { Icon } from '../components/Icons';
import { PROGRESS_TRACKS } from '../data/mockData';

const TRACK_OPTIONS = [
  'AI & Spatial Computing Track',
  'Quantum Systems & Physics Track',
  'Molecular & Bioengineering Track',
  'Computer Graphics & 3D Simulation',
];

export function ProfileView({
  user,
  onUpdateProfile,
  onLogout,
  onNavigate,
  isSupabaseConfigured,
}) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [nameError, setNameError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleProfileSave = async (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Display name must be at least 2 characters.');
      return;
    }
    setNameError('');
    setSaveError('');
    setSaving(true);
    try {
      await onUpdateProfile({ name: trimmed, role });
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 2600);
    } catch (err) {
      setSaveError(err?.message || 'Unable to update student profile.');
    } finally {
      setSaving(false);
    }
  };

  const joinedLabel = user.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Today';

  return (
    <div className="lv-view-stack">
      <section className="lv-card lv-profile-hero">
        <div className="lv-profile-identity">
          <div className="lv-avatar lv-avatar-xl">{user.initials}</div>
          <div>
            <div className="lv-profile-badges">
              <span className="lv-tag accent-blue">{user.level}</span>
              <span className="lv-tag accent-purple">
                {isSupabaseConfigured ? 'Supabase Verified' : 'Dev Session Active'}
              </span>
            </div>
            <h2 className="lv-profile-name">{user.name}</h2>
            <p className="lv-profile-email">{user.email}</p>
            <p className="lv-profile-track">
              {user.role} · Member since {joinedLabel}
            </p>
          </div>
        </div>

        <div className="lv-profile-hero-actions">
          <button
            type="button"
            className="lv-btn lv-btn-secondary"
            onClick={() => onNavigate('intelligence')}
          >
            <Icon name="chart" size={16} />
            <span>Learning Analytics</span>
          </button>
          <button
            type="button"
            className="lv-btn lv-btn-danger"
            onClick={onLogout}
          >
            <Icon name="logout" size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </section>

      <div className="lv-lower-grid">
        <form className="lv-card lv-pref-form" onSubmit={handleProfileSave} noValidate>
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Student Identity & Academic Track</h2>
              <p className="lv-card-sub">
                Update your student display details for the LEARNVERSE workspace
              </p>
            </div>
          </div>

          <div className={`lv-field ${nameError ? 'has-error' : ''}`}>
            <label className="lv-field-label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              className="lv-input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError('');
              }}
              aria-invalid={Boolean(nameError)}
            />
            {nameError && (
              <p className="lv-field-error" role="alert">
                {nameError}
              </p>
            )}
          </div>

          <div className="lv-field">
            <label className="lv-field-label" htmlFor="profile-email">
              Registered Email
            </label>
            <input
              id="profile-email"
              type="email"
              className="lv-input is-readonly"
              value={user.email}
              readOnly
            />
          </div>

          <div className="lv-field">
            <label className="lv-field-label" htmlFor="profile-track">
              Primary Learning Track
            </label>
            <select
              id="profile-track"
              className="lv-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {TRACK_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="lv-pref-actions">
            <button type="submit" className="lv-btn lv-btn-primary" disabled={saving}>
              <Icon name="check" size={16} />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
            {savedBanner && (
              <span className="lv-save-toast">
                {isSupabaseConfigured
                  ? 'Synced to Supabase student_profiles'
                  : 'Student profile updated'}
              </span>
            )}
            {saveError && (
              <span className="lv-field-error" role="alert">
                {saveError}
              </span>
            )}
          </div>
        </form>

        <section className="lv-card">
          <div className="lv-card-head">
            <div>
              <h2 className="lv-card-title">Account Snapshot & Active Tracks</h2>
              <p className="lv-card-sub">
                Your progress synced with your student session
              </p>
            </div>
          </div>

          <div className="lv-pref-stats lv-profile-metrics">
            <div>
              <span>Total XP</span>
              <strong>{user.xp.toLocaleString()}</strong>
            </div>
            <div>
              <span>Study Streak</span>
              <strong>{user.streakDays} Days</strong>
            </div>
            <div>
              <span>Auth Provider</span>
              <strong>{isSupabaseConfigured ? 'Supabase' : 'Dev Local'}</strong>
            </div>
          </div>

          <ul className="lv-simple-list lv-mt-sm">
            {PROGRESS_TRACKS.map((track) => (
              <li key={track.id}>
                <button
                  type="button"
                  className="lv-simple-row"
                  onClick={() => onNavigate(track.moduleId)}
                >
                  <div>
                    <strong>{track.title}</strong>
                    <span>
                      {track.completedLessons}/{track.totalLessons} lessons ·{' '}
                      {track.progress}%
                    </span>
                  </div>
                  <Icon name="arrow-right" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
