import { ActivityFeed } from '../components/ActivityFeed';
import { ModuleCard } from '../components/ModuleCard';
import { ProgressCard } from '../components/ProgressCard';
import { StatCard } from '../components/StatCard';
import { WelcomeBanner } from '../components/WelcomeBanner';
import {
  CORE_MODULES,
  LEARNING_STATS,
  PROGRESS_TRACKS,
  RECENT_ACTIVITIES,
} from '../data/mockData';

export function DashboardView({ user, onNavigate }) {
  return (
    <div className="lv-dashboard-flow">
      <WelcomeBanner user={user} onNavigate={onNavigate} />

      <section aria-label="Learning statistics">
        <div className="lv-section-head">
          <div>
            <h2 className="lv-section-title">Learning Statistics</h2>
            <p className="lv-section-sub">Weekly telemetry across your spatial study sessions</p>
          </div>
        </div>
        <div className="lv-stats-grid">
          {LEARNING_STATS.map((stat) => (
            <StatCard key={stat.id} stat={stat} />
          ))}
        </div>
      </section>

      <section aria-label="Core AI learning modules">
        <div className="lv-section-head">
          <div>
            <h2 className="lv-section-title">Core Learning Modules</h2>
            <p className="lv-section-sub">
              Launch an interactive workspace to explore concepts, synthesize notes, or test mastery
            </p>
          </div>
        </div>
        <div className="lv-modules-grid">
          {CORE_MODULES.map((module) => (
            <ModuleCard
              key={module.id}
              module={module}
              onLaunch={onNavigate}
            />
          ))}
        </div>
      </section>

      <section className="lv-lower-grid" aria-label="Progress tracks and recent activities">
        <div className="lv-progress-column">
          <div className="lv-section-head">
            <div>
              <h2 className="lv-section-title">Active Learning Progress</h2>
              <p className="lv-section-sub">Continue where you left off across your enrolled tracks</p>
            </div>
            <button
              type="button"
              className="lv-text-btn"
              onClick={() => onNavigate('library')}
            >
              View all tracks
            </button>
          </div>

          <div className="lv-progress-grid">
            {PROGRESS_TRACKS.map((track) => (
              <ProgressCard
                key={track.id}
                track={track}
                onContinue={onNavigate}
              />
            ))}
          </div>
        </div>

        <div className="lv-activity-column">
          <div className="lv-section-head">
            <div>
              <h2 className="lv-section-title">Activity Stream</h2>
              <p className="lv-section-sub">Click any milestone to jump straight back in</p>
            </div>
          </div>
          <ActivityFeed
            activities={RECENT_ACTIVITIES}
            onSelectActivity={onNavigate}
          />
        </div>
      </section>
    </div>
  );
}
