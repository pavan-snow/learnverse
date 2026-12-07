import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icons';

const SEARCH_INDEX = [
  { label: 'Dashboard Overview', category: 'Page', targetView: 'dashboard' },
  { label: '3D Concept Explorer', category: 'Module', targetView: 'concept-explorer' },
  { label: 'Transformer Multi-Head Attention (3D)', category: '3D Scene', targetView: 'concept-explorer' },
  { label: 'Hydrogen 3d2 Orbital Cloud (3D)', category: '3D Scene', targetView: 'concept-explorer' },
  { label: 'Upload-to-Learning AI Studio', category: 'Module', targetView: 'upload-learning' },
  { label: 'Virtual Learning Challenges', category: 'Module', targetView: 'challenges' },
  { label: 'Learning Intelligence Dashboard', category: 'Module', targetView: 'intelligence' },
  { label: 'Study Library & Saved Decks', category: 'Workspace', targetView: 'library' },
  { label: 'Student Profile & Account', category: 'Account', targetView: 'profile' },
  { label: 'Learner Preferences', category: 'Settings', targetView: 'preferences' },
];

export function TopBar({
  title,
  subtitle,
  activeView,
  onOpenMenu,
  onNavigate,
  onLogout,
  notifications,
  onMarkAllRead,
  user,
}) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);
  const searchRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredResults = query.trim()
    ? SEARCH_INDEX.filter(
        (entry) =>
          entry.label.toLowerCase().includes(query.toLowerCase()) ||
          entry.category.toLowerCase().includes(query.toLowerCase()),
      ).slice(0, 5)
    : [];

  useEffect(() => {
    const handleOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSelectSearch = (targetView) => {
    onNavigate(targetView);
    setQuery('');
    setSearchFocused(false);
  };

  return (
    <header className="lv-topbar">
      <div className="lv-topbar-left">
        <button
          type="button"
          className="lv-icon-btn lv-menu-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <Icon name="menu" size={20} />
        </button>

        <div className="lv-page-heading">
          <div className="lv-breadcrumb">
            <button
              type="button"
              className="lv-breadcrumb-root"
              onClick={() => onNavigate('dashboard')}
            >
              LEARNVERSE
            </button>
            <span aria-hidden="true">/</span>
            <span>{activeView === 'dashboard' ? 'Overview' : title}</span>
          </div>
          <h1 className="lv-page-title">{title}</h1>
          {subtitle && <p className="lv-page-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="lv-topbar-actions">
        <div className="lv-search-wrap" ref={searchRef}>
          <Icon name="search" size={16} className="lv-search-icon" />
          <input
            type="search"
            className="lv-search-input"
            placeholder="Jump to module, 3D model..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            aria-label="Search modules and concepts"
          />
          {searchFocused && query.trim().length > 0 && (
            <div className="lv-search-dropdown" role="listbox">
              {filteredResults.length > 0 ? (
                filteredResults.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="lv-search-result"
                    onClick={() => handleSelectSearch(item.targetView)}
                  >
                    <span>{item.label}</span>
                    <span className="lv-search-cat">{item.category}</span>
                  </button>
                ))
              ) : (
                <div className="lv-search-empty">No matching modules found</div>
              )}
            </div>
          )}
        </div>

        <div className="lv-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="lv-icon-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Toggle notifications"
            aria-expanded={notifOpen}
          >
            <Icon name="bell" size={19} />
            {unreadCount > 0 && <span className="lv-notif-dot">{unreadCount}</span>}
          </button>

          {notifOpen && (
            <div className="lv-notif-panel" role="dialog" aria-label="Notifications">
              <div className="lv-notif-header">
                <span>Learning Alerts</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="lv-text-btn"
                    onClick={onMarkAllRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <ul className="lv-notif-list">
                {notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`lv-notif-item ${item.unread ? 'is-unread' : ''}`}
                      onClick={() => {
                        onNavigate(item.targetView);
                        setNotifOpen(false);
                      }}
                    >
                      <div className="lv-notif-title-row">
                        <strong>{item.title}</strong>
                        <span>{item.time}</span>
                      </div>
                      <p>{item.detail}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <button
          type="button"
          className="lv-xp-pill"
          onClick={() => onNavigate('challenges')}
          title="View XP & Challenges"
        >
          <Icon name="sparkles" size={15} />
          <span>{user.xp.toLocaleString()} XP</span>
        </button>

        <button
          type="button"
          className="lv-icon-btn lv-topbar-avatar"
          onClick={() => onNavigate('profile')}
          aria-label="Open student profile"
          title={`Student Profile (${user.name})`}
        >
          <span>{user.initials}</span>
        </button>

        <button
          type="button"
          className="lv-icon-btn"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
        >
          <Icon name="logout" size={18} />
        </button>
      </div>
    </header>
  );
}
