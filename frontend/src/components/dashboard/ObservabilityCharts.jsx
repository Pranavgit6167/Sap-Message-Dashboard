import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'
import Panel from '../common/Panel.jsx'
import { formatDuration } from '../../lib/formatters.js'

const STATUS_COLORS = {
  COMPLETED: '#10b981',
  FAILED: '#f43f5e',
  RUNNING: '#f59e0b',
}
const STATUS_COLOR_ARRAY = ['#10b981', '#f43f5e', '#f59e0b']

// ─── Custom Tooltip ────────────────────────────────────────────────

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div
      className="rounded-[16px] px-4 py-3 text-sm"
      style={{
        background: 'rgba(4, 8, 18, 0.97)',
        border: '1px solid rgba(51, 65, 85, 0.55)',
        boxShadow: '0 16px 48px rgba(2, 6, 23, 0.60)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {label ? (
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </p>
      ) : null}
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2.5 text-[12px]">
          <span
            className="h-2 w-2 flex-shrink-0 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-slate-400">{entry.name}:</span>
          <span className="font-semibold text-white">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Chart Panel Wrapper ───────────────────────────────────────────

function ChartPanel({ title, description, children, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
    >
      <Panel title={title} description={description} className="chart-card">
        <div className="h-72">{children}</div>
      </Panel>
    </motion.div>
  )
}

// ─── Chart Exports ─────────────────────────────────────────────────

export function OverviewCharts({ charts }) {
  return (
    <div className="grid gap-5 xl:grid-cols-3">
      <StatusDistributionCard charts={charts} index={0} />
      <FlowVolumeCard charts={charts} index={1} />
      <DurationCard charts={charts} index={2} />
    </div>
  )
}

export function AnalyticsCharts({ charts }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-3">
        <StatusDistributionCard charts={charts} index={0} />
        <FlowVolumeCard charts={charts} index={1} />
        <DurationCard charts={charts} index={2} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <TimelineCard charts={charts} index={3} />
        <FailureTrendCard charts={charts} index={4} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <TopFailingFlowsCard charts={charts} index={5} />
        <HeatmapCard charts={charts} index={6} />
      </div>
    </div>
  )
}

// ─── Individual Cards ──────────────────────────────────────────────

function StatusDistributionCard({ charts, index = 0 }) {
  const data = charts?.statusBreakdown || []

  return (
    <ChartPanel
      title="Status Mix"
      description="Current success, failure, and in-flight distribution."
      index={index}
    >
      {data.length === 0 ? (
        <EmptyChartState message="No status data available" />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={68}
              outerRadius={108}
              paddingAngle={4}
              strokeWidth={0}
            >
              {data.map((entry, i) => (
                <Cell
                  key={entry.name}
                  fill={STATUS_COLOR_ARRAY[i % STATUS_COLOR_ARRAY.length]}
                  opacity={0.9}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartPanel>
  )
}

function FlowVolumeCard({ charts, index = 0 }) {
  const data = charts?.logsByFlow || []

  return (
    <ChartPanel
      title="Integration Flow Volume"
      description="Top flows by observed message count."
      index={index}
    >
      {data.length === 0 ? (
        <EmptyChartState message="No flow volume data available" />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 32 }}>
            <CartesianGrid
              stroke="rgba(148,163,184,0.07)"
              vertical={false}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 10 }}
              angle={-22}
              textAnchor="end"
              interval={0}
              height={60}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" name="Messages" fill="#22d3ee" radius={[10, 10, 0, 0]} opacity={0.85} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartPanel>
  )
}

function DurationCard({ charts, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
    >
      <Panel
        title="Execution Duration"
        description="Average and peak execution time across persisted records."
        className="chart-card"
      >
        <div className="flex h-72 flex-col gap-4 justify-center">
          <DurationTile
            label="Average Duration"
            value={formatDuration(charts?.averageExecutionDurationMs)}
            accent="cyan"
          />
          <DurationTile
            label="Peak Duration"
            value={formatDuration(charts?.maxExecutionDurationMs)}
            accent="amber"
          />
        </div>
      </Panel>
    </motion.div>
  )
}

function DurationTile({ label, value, accent }) {
  const accentMap = {
    cyan: {
      bg: 'rgba(34,211,238,0.07)',
      border: 'rgba(34,211,238,0.18)',
      color: '#22d3ee',
    },
    amber: {
      bg: 'rgba(245,158,11,0.07)',
      border: 'rgba(245,158,11,0.18)',
      color: '#f59e0b',
    },
  }
  const ac = accentMap[accent] || accentMap.cyan

  return (
    <div
      className="rounded-[18px] p-5"
      style={{ background: ac.bg, border: `1px solid ${ac.border}` }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-600">
        {label}
      </div>
      <div
        className="text-display mt-3 text-[2rem] font-bold leading-none tracking-tight"
        style={{ color: ac.color }}
      >
        {value}
      </div>
    </div>
  )
}

function TimelineCard({ charts, index = 0 }) {
  const data = charts?.logsOverTime || []

  return (
    <ChartPanel
      title="Logs Over Time"
      description="Hourly volume and failure counts from the latest sync horizon."
      index={index}
    >
      {data.length === 0 ? (
        <EmptyChartState message="No timeline data available" />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 8 }}>
            <CartesianGrid
              stroke="rgba(148,163,184,0.07)"
              vertical={false}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="total"
              name="Total"
              stroke="#22d3ee"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 4, fill: '#22d3ee' }}
            />
            <Line
              type="monotone"
              dataKey="failed"
              name="Failed"
              stroke="#f43f5e"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#f43f5e' }}
              strokeDasharray="4 2"
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartPanel>
  )
}

function FailureTrendCard({ charts, index = 0 }) {
  const data = charts?.failureTrend || []

  return (
    <ChartPanel
      title="Failure Trend"
      description="Daily failure signal across recent persisted message history."
      index={index}
    >
      {data.length === 0 ? (
        <EmptyChartState message="No failure trend data available" />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 10, left: -20, bottom: 8 }}>
            <CartesianGrid
              stroke="rgba(148,163,184,0.07)"
              vertical={false}
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748b', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748b', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="failures"
              name="Failures"
              fill="#f43f5e"
              radius={[10, 10, 0, 0]}
              opacity={0.85}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartPanel>
  )
}

function TopFailingFlowsCard({ charts, index = 0 }) {
  const data = charts?.topFailingFlows || []

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
    >
      <Panel
        title="Top Failing iFlows"
        description="Flows with the highest error count for the current tenant."
        className="chart-card"
      >
        {data.length === 0 ? (
          <div className="flex min-h-[120px] flex-col items-center justify-center gap-2">
            <div className="text-sm font-medium text-emerald-400">✓ No significant failures</div>
            <p className="text-xs text-slate-600">No top-failing flows identified in current data.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.map((item, i) => {
              const maxCount = data[0]?.count || 1
              const pct = Math.round((item.count / maxCount) * 100)

              return (
                <div
                  key={item.name}
                  className="relative overflow-hidden rounded-[16px] p-3.5"
                  style={{
                    background: 'rgba(8, 13, 28, 0.75)',
                    border: '1px solid rgba(244,63,94,0.15)',
                  }}
                >
                  {/* Progress bar background */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-[16px] transition-all"
                    style={{
                      width: `${pct}%`,
                      background: 'rgba(244, 63, 94, 0.07)',
                    }}
                  />
                  <div className="relative flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-[0.20em] text-slate-600">
                        Rank {i + 1}
                      </div>
                      <div className="mt-0.5 truncate text-[12px] font-semibold text-white">
                        {item.name}
                      </div>
                    </div>
                    <div
                      className="text-display flex-shrink-0 text-[1.5rem] font-bold"
                      style={{ color: '#f43f5e' }}
                    >
                      {item.count}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Panel>
    </motion.div>
  )
}

function HeatmapCard({ charts, index = 0 }) {
  const data = charts?.hourlyFailuresHeatmap || []
  const maxFailures = Math.max(...data.map((d) => d.failures || 0), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
    >
      <Panel
        title="Hourly Failure Heatmap"
        description="Failure density by hour of day across all persisted records."
        className="chart-card"
      >
        <div className="grid grid-cols-6 gap-2 md:grid-cols-8">
          {Array.from({ length: 24 }, (_, hour) => {
            const item = data.find((entry) => entry.hour === hour)
            const failures = item?.failures || 0
            const intensity = failures / maxFailures

            return (
              <div
                key={hour}
                className="group relative rounded-[14px] p-3 text-center transition-all"
                title={`${String(hour).padStart(2, '0')}:00 — ${failures} failure${failures !== 1 ? 's' : ''}`}
                style={{
                  background: failures > 0
                    ? `rgba(244, 63, 94, ${0.06 + intensity * 0.30})`
                    : 'rgba(10, 16, 32, 0.55)',
                  border: failures > 0
                    ? `1px solid rgba(244, 63, 94, ${0.12 + intensity * 0.25})`
                    : '1px solid rgba(51, 65, 85, 0.28)',
                }}
              >
                <div
                  className="text-[9px] font-semibold uppercase tracking-[0.12em]"
                  style={{ color: failures > 0 ? 'rgba(253,164,175,0.80)' : '#475569' }}
                >
                  {String(hour).padStart(2, '0')}h
                </div>
                <div
                  className="text-display mt-1 text-[1.1rem] font-bold leading-none"
                  style={{ color: failures > 0 ? '#fda4af' : '#334155' }}
                >
                  {failures}
                </div>
              </div>
            )
          })}
        </div>
      </Panel>
    </motion.div>
  )
}

// ─── Empty state for charts ────────────────────────────────────────

function EmptyChartState({ message }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2">
      <div className="text-sm text-slate-600">{message}</div>
      <p className="text-xs text-slate-700">Sync data to populate this chart</p>
    </div>
  )
}
