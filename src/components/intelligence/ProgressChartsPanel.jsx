import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const source = item?.payload?.source;

  return (
    <div className="lv-chart-tooltip">
      <strong>{label}</strong>
      <span>
        {item.value}
        {unit}
      </span>
      {source && (
        <em>
          {source === 'saved'
            ? 'Saved student data'
            : source === 'hybrid'
              ? 'Sample + today live tracking'
              : 'Sample baseline data'}
        </em>
      )}
    </div>
  );
}

export function ProgressChartsPanel({
  improvementSeries,
  improvementSource,
  weeklyLearningTime,
}) {
  return (
    <div className="lv-intel-grid">
      <section className="lv-card" aria-label="Improvement over time chart">
        <div className="lv-card-head">
          <div>
            <h2 className="lv-card-title">Improvement Over Time</h2>
            <p className="lv-card-sub">
              Quiz accuracy progression across sessions
            </p>
          </div>
          <span
            className={`lv-tag ${improvementSource === 'saved' ? 'accent-cyan' : 'accent-purple'}`}
          >
            {improvementSource === 'saved'
              ? 'Saved Quiz Data'
              : improvementSource === 'hybrid'
                ? 'Sample + Saved'
                : 'Sample Data'}
          </span>
        </div>

        <div className="lv-recharts-box">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={improvementSeries}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="lvScoreFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="rgba(148, 163, 184, 0.14)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="label"
                stroke="#9cb0d6"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                stroke="#9cb0d6"
                fontSize={12}
                tickLine={false}
                unit="%"
              />
              <Tooltip content={<CustomTooltip unit="%" />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#38bdf8"
                strokeWidth={2.8}
                fill="url(#lvScoreFill)"
                activeDot={{ r: 5, fill: '#e0f2fe', stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="lv-card" aria-label="Weekly learning time chart">
        <div className="lv-card-head">
          <div>
            <h2 className="lv-card-title">Tracked Learning Time</h2>
            <p className="lv-card-sub">
              Daily study minutes (sample baseline + live today activity)
            </p>
          </div>
          <span className="lv-tag accent-blue">Sample + Live Today</span>
        </div>

        <div className="lv-recharts-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyLearningTime}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <defs>
                <linearGradient id="lvBarFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="rgba(148, 163, 184, 0.14)"
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="day"
                stroke="#9cb0d6"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#9cb0d6"
                fontSize={12}
                tickLine={false}
                unit="m"
              />
              <Tooltip content={<CustomTooltip unit=" min" />} />
              <Bar
                dataKey="minutes"
                fill="url(#lvBarFill)"
                radius={[8, 8, 0, 0]}
                maxBarSize={38}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
