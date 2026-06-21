import { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, Skeleton, EmptyState, ProgressRing } from '../components/ui/index.js';
import { useStats } from '../hooks/useStats';
import { useGoal } from '../hooks/useGoals';

const CHART_COLORS = [
  'var(--lamp)',
  'var(--info)',
  'var(--success)',
  'var(--warning)',
  'var(--error)',
  'var(--foreground-muted)',
];

const DAYS_OF_WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * A single stat card showing a large number and a label.
 */
function StatCard({ value, label }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-1 py-8">
      <span className="text-4xl font-semibold font-mono text-[var(--foreground)]">
        {value != null ? value.toLocaleString() : '—'}
      </span>
      <span className="text-sm text-[var(--foreground-muted)]">{label}</span>
    </Card>
  );
}

StatCard.propTypes = {
  value: PropTypes.number,
  label: PropTypes.string.isRequired,
};

/**
 * Skeleton placeholder for stat cards while loading.
 */
function StatCardSkeleton() {
  return (
    <Card className="flex flex-col items-center justify-center gap-2 py-8">
      <Skeleton className="h-10 w-20" />
      <Skeleton className="h-4 w-24" />
    </Card>
  );
}

/**
 * Streak heatmap grid — 7 columns (days of week), rows for weeks.
 * Each cell is colored by reading intensity.
 */
function StreakHeatmap({ data }) {
  if (!data || data.length === 0) {
    return null;
  }

  // Pad data to fill complete weeks (multiple of 7)
  const padded = [...data];
  while (padded.length % 7 !== 0) {
    padded.unshift({ date: '', count: 0 });
  }

  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-medium text-[var(--foreground)]">Reading Streak</h3>
      <div className="flex gap-1 text-xs text-[var(--foreground-muted)] mb-1">
        {DAYS_OF_WEEK.map((d) => (
          <span key={d} className="w-4 text-center">
            {d.charAt(0)}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-0.5">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex gap-0.5">
            {week.map((day, di) => {
              const opacity =
                day.count === 0
                  ? 0
                  : day.count === 1
                    ? 0.3
                    : day.count === 2
                      ? 0.55
                      : day.count >= 3
                        ? 0.85
                        : 0;

              return (
                <div
                  key={`${wi}-${di}`}
                  title={day.date ? `${day.date}: ${day.count} pages` : ''}
                  className="w-4 h-4 rounded-sm transition-colors duration-150"
                  style={{
                    backgroundColor:
                      day.count > 0
                        ? `color-mix(in srgb, var(--lamp) ${Math.round(opacity * 100)}%, var(--border))`
                        : 'var(--border)',
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

StreakHeatmap.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.string,
      count: PropTypes.number,
    })
  ),
};

/**
 * Custom Recharts tooltip styled to match the design system.
 */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2 shadow-sm">
      <p className="text-xs text-[var(--foreground-muted)] mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-medium text-[var(--foreground)]">
          {entry.name}: {entry.value?.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

ChartTooltip.propTypes = {
  active: PropTypes.bool,
  payload: PropTypes.array,
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

/**
 * StatsPage — reading statistics dashboard with charts, streak heatmap,
 * and goal progress.
 */
export function StatsPage() {
  const { data: stats, isLoading, isError, error } = useStats();
  const currentYear = new Date().getFullYear();
  const { data: goal } = useGoal(currentYear);

  const genreData = useMemo(() => {
    if (!stats?.genreDistribution) return [];
    return stats.genreDistribution.map((g) => ({
      name: g.genre || g.name,
      value: g.count || g.value,
    }));
  }, [stats]);

  const ratingsData = useMemo(() => {
    if (!stats?.ratingsDistribution) return [];
    return stats.ratingsDistribution;
  }, [stats]);

  const timelineData = useMemo(() => {
    if (!stats?.timeline) return [];
    return stats.timeline;
  }, [stats]);

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="h-64" />
          <Card className="h-64" />
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <EmptyState
          message={error?.message || 'Failed to load stats. Please try again.'}
        />
      </div>
    );
  }

  // Empty state — no data yet
  if (!stats || stats.booksRead === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <h1
          className="text-3xl font-semibold mb-8"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Your Reading Stats
        </h1>
        <EmptyState
          icon={
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
          }
          message="Start reading to see your stats"
        />
      </div>
    );
  }

  const goalProgress =
    goal && goal.booksTarget > 0
      ? Math.round((stats.booksRead / goal.booksTarget) * 100)
      : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
      {/* Page title */}
      <h1
        className="text-3xl font-semibold"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        Your Reading Stats
      </h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard value={stats.booksRead} label="Books Read" />
        <StatCard value={stats.pagesRead} label="Pages Read" />
        <StatCard value={stats.currentStreak} label="Day Streak" />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Books / pages over time */}
        {timelineData.length > 0 && (
          <Card className="space-y-3">
            <h3 className="text-lg font-medium text-[var(--foreground)]">
              Reading Over Time
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={timelineData}>
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--foreground-muted)', fontSize: 12 }}
                  axisLine={{ stroke: 'var(--border)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--foreground-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar
                  dataKey="books"
                  name="Books"
                  fill="var(--lamp)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="pages"
                  name="Pages"
                  fill="var(--foreground-muted)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Genre distribution */}
        {genreData.length > 0 && (
          <Card className="space-y-3">
            <h3 className="text-lg font-medium text-[var(--foreground)]">
              Genre Distribution
            </h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={genreData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {genreData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={CHART_COLORS[i % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 text-xs text-[var(--foreground-muted)]">
              {genreData.map((g, i) => (
                <span key={g.name} className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm"
                    style={{
                      backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                    }}
                  />
                  {g.name}
                </span>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Ratings distribution */}
      {ratingsData.length > 0 && (
        <Card className="space-y-3">
          <h3 className="text-lg font-medium text-[var(--foreground)]">
            Ratings Distribution
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ratingsData} layout="vertical">
              <XAxis
                type="number"
                tick={{ fill: 'var(--foreground-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="stars"
                tick={{ fill: 'var(--foreground-muted)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip content={<ChartTooltip />} />
              <Bar
                dataKey="count"
                name="Books"
                fill="var(--lamp)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Streak heatmap */}
      <Card>
        <StreakHeatmap data={stats.streakHeatmap} />
      </Card>

      {/* Goal progress */}
      {goal && goal.booksTarget > 0 && (
        <Card className="flex items-center gap-6">
          <ProgressRing progress={goalProgress} size={80} strokeWidth={6} />
          <div>
            <h3 className="text-lg font-medium text-[var(--foreground)]">
              {currentYear} Goal Progress
            </h3>
            <p className="text-[var(--foreground-muted)] text-sm mt-1">
              {stats.booksRead} of {goal.booksTarget} books ({goalProgress}%)
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}
