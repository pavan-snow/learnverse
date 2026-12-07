import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function TopicTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="lv-chart-tooltip">
      <strong>{item.topic}</strong>
      <span>{item.score}% accuracy</span>
      <em>
        {item.source === 'saved'
          ? `Saved (${item.attemptsCount} ${item.attemptsCount === 1 ? 'quiz' : 'quizzes'})`
          : 'Sample baseline data'}
      </em>
    </div>
  );
}

export function TopicPerformancePanel({ topicPerformance }) {
  return (
    <section className="lv-card" aria-label="Topic-wise performance">
      <div className="lv-card-head">
        <div>
          <h2 className="lv-card-title">Topic-Wise Performance</h2>
          <p className="lv-card-sub">
            Subject accuracy across Science, Mathematics, Physics & Computer Science
          </p>
        </div>
        <span className="lv-tag accent-blue">Target: 75%+</span>
      </div>

      <div className="lv-recharts-box lv-recharts-sm">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={topicPerformance}
            margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          >
            <CartesianGrid
              stroke="rgba(148, 163, 184, 0.14)"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="topic"
              stroke="#9cb0d6"
              fontSize={11}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke="#9cb0d6"
              fontSize={12}
              tickLine={false}
              unit="%"
            />
            <Tooltip content={<TopicTooltip />} />
            <Bar dataKey="score" radius={[8, 8, 0, 0]} maxBarSize={44}>
              {topicPerformance.map((entry) => (
                <Cell
                  key={entry.topic}
                  fill={entry.needsPractice ? '#a855f7' : '#38bdf8'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="lv-topic-perf-list">
        {topicPerformance.map((item) => (
          <div key={item.topic} className="lv-topic-perf-row">
            <div className="lv-topic-perf-meta">
              <strong>{item.topic}</strong>
              <span className={`lv-tag ${item.source === 'saved' ? 'accent-cyan' : 'accent-purple'}`}>
                {item.source === 'saved'
                  ? `Saved (${item.attemptsCount})`
                  : 'Sample'}
              </span>
            </div>
            <div className="lv-topic-perf-bar-col">
              <div className="lv-progress-track">
                <div
                  className={`lv-progress-fill ${item.needsPractice ? 'accent-purple' : 'accent-cyan'}`}
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
            <strong className="lv-topic-perf-score">{item.score}%</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
