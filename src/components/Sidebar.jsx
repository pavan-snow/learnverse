import { Icon, LearnverseLogo } from './Icons';

export function Sidebar({
  navItems,
  activeView,
  onNavigate,
  onLogout,
  user,
  isOpen,
  onClose,
}) {
  const coreItems = navItems.filter((item) => item.section === 'core');
  const workspaceItems = navItems.filter((item) => item.section === 'workspace');
  const goalPercent = Math.min(
    100,
    Math.round((user.completedTodayMinutes / user.dailyGoalMinutes) * 100),
  );

  const handleNavClick = (id) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="lv-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`lv-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Primary Navigation"
      >
        <div className="lv-sidebar-header">
          <button
            type="button"
            className="lv-brand"
            onClick={() => handleNavClick('dashboard')}
          >
            <LearnverseLogo size={38} />
            <div className="lv-brand-text">
              <span className="lv-brand-name">LEARNVERSE</span>
              <span className="lv-brand-tag">AI Spatial Academy</span>
            </div>
          </button>

          <button
            type="button"
            className="lv-icon-btn lv-sidebar-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className="lv-nav-scroll">
          <div className="lv-nav-group">
            <p className="lv-nav-heading">Learning Modules</p>
            <ul className="lv-nav-list">
              {coreItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`lv-nav-link ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="lv-nav-icon">
                        <Icon name={item.id} size={18} />
                      </span>
                      <span className="lv-nav-label">{item.label}</span>
                      {item.badge && (
                        <span className="lv-nav-badge">{item.badge}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lv-nav-group">
            <p className="lv-nav-heading">Workspace</p>
            <ul className="lv-nav-list">
              {workspaceItems.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`lv-nav-link ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="lv-nav-icon">
                        <Icon name={item.id} size={18} />
                      </span>
                      <span className="lv-nav-label">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="lv-sidebar-footer">
          <div className="lv-goal-card">
            <div className="lv-goal-header">
              <span className="lv-goal-title">Daily Focus Goal</span>
              <span className="lv-goal-value">
                {user.completedTodayMinutes}/{user.dailyGoalMinutes} min
              </span>
            </div>
            <div className="lv-progress-track">
              <div
                className="lv-progress-fill accent-blue"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
            <p className="lv-goal-sub">
              {goalPercent}% complete · {user.streakDays}-day streak active
            </p>
          </div>

          <div className="lv-sidebar-account-row">
            <button
              type="button"
              className="lv-user-card"
              onClick={() => handleNavClick('profile')}
              title="Open Student Profile"
            >
              <div className="lv-avatar">{user.initials}</div>
              <div className="lv-user-meta">
                <span className="lv-user-name">{user.name}</span>
                <span className="lv-user-level">{user.level}</span>
              </div>
            </button>

            <button
              type="button"
              className="lv-icon-btn lv-logout-icon-btn"
              onClick={() => {
                onClose();
                onLogout();
              }}
              aria-label="Log out"
              title="Log out"
            >
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
