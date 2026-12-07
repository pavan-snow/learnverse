import { useEffect, useState } from 'react';
import { Icon } from '../components/Icons';
import { AnalyticsKpiStrip } from '../components/intelligence/AnalyticsKpiStrip';
import { PracticeFocusPanel } from '../components/intelligence/PracticeFocusPanel';
import { ProgressChartsPanel } from '../components/intelligence/ProgressChartsPanel';
import { RecentLearningTimeline } from '../components/intelligence/RecentLearningTimeline';
import { TopicPerformancePanel } from '../components/intelligence/TopicPerformancePanel';
import { learningAnalyticsService } from '../services/learningAnalyticsService';

export function IntelligenceView({ user, onNavigate }) {
  const [cloudAnalytics, setCloudAnalytics] = useState(null);

  useEffect(() => {
    let active = true;
    if (user?.provider !== 'supabase') return undefined;

    learningAnalyticsService.syncCloudAnalytics(user).then((synced) => {
      if (active && synced) {
        setCloudAnalytics(synced);
      }
    });

    return () => {
      active = false;
    };
  }, [user]);

  const analytics =
    user?.provider === 'supabase' && cloudAnalytics
      ? cloudAnalytics
      : learningAnalyticsService.getStudentAnalytics(user);

  const { summaryKpis } = analytics;

  return (
    <div className="lv-view-stack">
      <div className="lv-analytics-notice" role="note">
        <Icon name="info" size={18} />
        <div>
          <strong>
            {user?.provider === 'supabase'
              ? 'Connected to Supabase Student Analytics'
              : 'Transparent Local + Sample Analytics Mode'}
          </strong>
          <p>
            {analytics.hasSavedQuizzes
              ? `Displaying ${summaryKpis.quizAttemptsCount} saved quiz ${summaryKpis.quizAttemptsCount === 1 ? 'attempt' : 'attempts'} from your session alongside clearly labelled sample baseline metrics.`
              : 'No saved quiz attempts recorded yet — baseline cards and charts display clearly labelled sample data until you complete challenges.'}
          </p>
        </div>
      </div>

      <AnalyticsKpiStrip kpis={summaryKpis} />

      <ProgressChartsPanel
        improvementSeries={analytics.improvementSeries}
        improvementSource={summaryKpis.improvementSource}
        weeklyLearningTime={analytics.weeklyLearningTime}
      />

      <div className="lv-lower-grid">
        <TopicPerformancePanel topicPerformance={analytics.topicPerformance} />
        <PracticeFocusPanel
          recommendations={analytics.practiceRecommendations}
          onNavigate={onNavigate}
        />
      </div>

      <RecentLearningTimeline
        recentActivities={analytics.recentActivities}
        savedQuizHistory={analytics.savedQuizHistory}
        onNavigate={onNavigate}
      />
    </div>
  );
}
