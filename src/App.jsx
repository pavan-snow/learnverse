import { Suspense, lazy, useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { NAV_ITEMS, NOTIFICATIONS, USER_PROFILE } from './data/mockData';
import { authService } from './services/authService';
import { challengeProgressService } from './services/challengeProgressService';
import { AuthView } from './views/AuthView';
import { DashboardView } from './views/DashboardView';
import './App.css';

const ChallengesView = lazy(() =>
  import('./views/ChallengesView').then((m) => ({ default: m.ChallengesView })),
);
const ConceptExplorerView = lazy(() =>
  import('./views/ConceptExplorerView').then((m) => ({
    default: m.ConceptExplorerView,
  })),
);
const IntelligenceView = lazy(() =>
  import('./views/IntelligenceView').then((m) => ({
    default: m.IntelligenceView,
  })),
);
const PreferencesView = lazy(() =>
  import('./views/PreferencesView').then((m) => ({
    default: m.PreferencesView,
  })),
);
const ProfileView = lazy(() =>
  import('./views/ProfileView').then((m) => ({ default: m.ProfileView })),
);
const StudyLibraryView = lazy(() =>
  import('./views/StudyLibraryView').then((m) => ({
    default: m.StudyLibraryView,
  })),
);
const UploadLearningView = lazy(() =>
  import('./views/UploadLearningView').then((m) => ({
    default: m.UploadLearningView,
  })),
);

const VIEW_META = {
  dashboard: {
    title: 'Learning Command Center',
    subtitle: 'Your AI-guided spatial learning hub and daily telemetry',
  },
  'concept-explorer': {
    title: '3D Concept Explorer',
    subtitle: 'Inspect layered spatial concepts with interactive orbit controls',
  },
  'upload-learning': {
    title: 'Upload-to-Learning AI',
    subtitle: 'Preview instant summaries, key terminology, and flashcards',
  },
  challenges: {
    title: 'Virtual Learning Challenges',
    subtitle: 'Sharpen recall with timed interactive sprints and cohort rankings',
  },
  intelligence: {
    title: 'Learning Intelligence Dashboard',
    subtitle: 'Retention trajectory, subject mastery, and next-step guidance',
  },
  library: {
    title: 'Study Library',
    subtitle: 'Saved 3D models, enrolled tracks, and synthesized study decks',
  },
  profile: {
    title: 'Student Profile',
    subtitle: 'Manage your student identity, academic track, and session',
  },
  preferences: {
    title: 'Learner Preferences',
    subtitle: 'Daily focus target and workspace notification settings',
  },
};

function getHashRoute() {
  return window.location.hash.replace('#', '');
}

export function App() {
  const [session, setSession] = useState(() => authService.getSession());
  const [hydratingAuth, setHydratingAuth] = useState(() =>
    authService.isSupabaseConfigured,
  );
  const [authMode, setAuthMode] = useState(() =>
    getHashRoute() === 'register' ? 'register' : 'login',
  );
  const [authNotice, setAuthNotice] = useState('');
  const [activeView, setActiveView] = useState(() => {
    const hash = getHashRoute();
    return VIEW_META[hash] ? hash : 'dashboard';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(
    USER_PROFILE.dailyGoalMinutes,
  );
  const [challengePoints, setChallengePoints] = useState(() => {
    const initialSession = authService.getSession();
    if (!initialSession) return 0;
    return challengeProgressService.loadProgress(initialSession).totalPoints;
  });

  useEffect(() => {
    if (!authService.isSupabaseConfigured) return undefined;

    let mounted = true;
    authService
      .hydrateSession()
      .then((hydrated) => {
        if (!mounted) return;
        setSession(hydrated);
        if (hydrated) {
          challengeProgressService
            .syncFromSupabase(hydrated)
            .then((synced) => {
              if (mounted) setChallengePoints(synced.totalPoints);
            });
        }
      })
      .finally(() => {
        if (mounted) setHydratingAuth(false);
      });

    const unsubscribe = authService.onAuthStateChange((nextStudent) => {
      if (!mounted) return;
      setSession(nextStudent);
      if (nextStudent) {
        challengeProgressService
          .syncFromSupabase(nextStudent)
          .then((synced) => {
            if (mounted) setChallengePoints(synced.totalPoints);
          });
      } else {
        setChallengePoints(0);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const user = session
    ? {
        ...USER_PROFILE,
        ...session,
        xp: USER_PROFILE.xp + challengePoints,
        dailyGoalMinutes,
      }
    : null;

  useEffect(() => {
    const onHashChange = () => {
      const next = getHashRoute();
      if (!session) {
        if (next === 'register' || next === 'login') {
          setAuthMode(next);
        }
        return;
      }
      if (VIEW_META[next]) {
        setActiveView(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [session]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = (viewId) => {
    if (!VIEW_META[viewId]) return;
    setActiveView(viewId);
    if (window.location.hash !== `#${viewId}`) {
      window.location.hash = viewId;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchAuthMode = (nextMode) => {
    setAuthNotice('');
    setAuthMode(nextMode);
    window.location.hash = nextMode;
  };

  const enterDashboardWithSession = (studentSession) => {
    setSession(studentSession);
    setChallengePoints(
      challengeProgressService.loadProgress(studentSession).totalPoints,
    );
    if (studentSession?.provider === 'supabase') {
      challengeProgressService.syncFromSupabase(studentSession).then((synced) => {
        setChallengePoints(synced.totalPoints);
      });
    }
    setAuthNotice('');
    setActiveView('dashboard');
    window.location.hash = 'dashboard';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (credentials) => {
    const student = await authService.loginStudent(credentials);
    enterDashboardWithSession(student);
  };

  const handleRegister = async (details) => {
    const result = await authService.registerStudent(details);
    if (result.student) {
      enterDashboardWithSession(result.student);
    }
    return result;
  };

  const handleDemoLogin = () => {
    const student = authService.loginDemoStudent();
    enterDashboardWithSession(student);
  };

  const handleUpdateProfile = async (updates) => {
    const updated = await authService.updateProfile(session, updates);
    if (updated) {
      setSession(updated);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setSession(null);
    setChallengePoints(0);
    setSidebarOpen(false);
    setAuthMode('login');
    setAuthNotice('You have signed out cleanly. Sign in to return to LEARNVERSE.');
    window.location.hash = 'login';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  if (hydratingAuth) {
    return (
      <div className="lv-auth-shell">
        <div className="lv-card lv-pack-placeholder">
          <span className="lv-spinner" aria-hidden="true" />
          <p>Connecting to LEARNVERSE Supabase session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthView
        mode={authMode}
        onSwitchMode={handleSwitchAuthMode}
        onLogin={handleLogin}
        onRegister={handleRegister}
        onDemoLogin={handleDemoLogin}
        isSupabaseConfigured={authService.isSupabaseConfigured}
        authNotice={authNotice}
      />
    );
  }

  const currentMeta = VIEW_META[activeView] || VIEW_META.dashboard;

  const renderView = () => {
    switch (activeView) {
      case 'concept-explorer':
        return <ConceptExplorerView onNavigate={handleNavigate} />;
      case 'upload-learning':
        return <UploadLearningView user={user} />;
      case 'challenges':
        return (
          <ChallengesView
            user={user}
            onNavigate={handleNavigate}
            onPointsChange={setChallengePoints}
          />
        );
      case 'intelligence':
        return <IntelligenceView user={user} onNavigate={handleNavigate} />;
      case 'library':
        return <StudyLibraryView user={user} onNavigate={handleNavigate} />;
      case 'profile':
        return (
          <ProfileView
            user={user}
            onUpdateProfile={handleUpdateProfile}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
            isSupabaseConfigured={authService.isSupabaseConfigured}
          />
        );
      case 'preferences':
        return (
          <PreferencesView
            user={user}
            dailyGoal={dailyGoalMinutes}
            onChangeDailyGoal={setDailyGoalMinutes}
          />
        );
      case 'dashboard':
      default:
        return <DashboardView user={user} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="lv-shell">
      <div className="lv-ambient-glow glow-blue" aria-hidden="true" />
      <div className="lv-ambient-glow glow-purple" aria-hidden="true" />

      <Sidebar
        navItems={NAV_ITEMS}
        activeView={activeView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="lv-main-area">
        <TopBar
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          activeView={activeView}
          onOpenMenu={() => setSidebarOpen(true)}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          user={user}
        />

        <main className="lv-content">
          <Suspense
            fallback={
              <div className="lv-card lv-pack-placeholder">
                <span className="lv-spinner" aria-hidden="true" />
                <p>Loading LEARNVERSE module...</p>
              </div>
            }
          >
            {renderView()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default App;
