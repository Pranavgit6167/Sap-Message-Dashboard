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
import Panel from '../common/Panel.jsx'
import { formatDuration } from '../../lib/formatters.js'

const statusColors = ['#22c55e', '#fb7185', '#f59e0b']

function ChartPanel({ title, description, children }) {
  return (
    <Panel title={title} description={description} className="chart-card">
      <div className="h-80">{children}</div>
    </Panel>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-950/95 px-4 py-3 text-sm text-slate-200 shadow-[0_18px_60px_rgba(2,6,23,0.55)]">
      {label ? <p className="mb-2 font-semibold text-white">{label}</p> : null}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          <span>{entry.name}: {entry.value}</span>
        </div>
      ))}
    </div>
  )
}

export function OverviewCharts({ charts }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <StatusDistributionCard charts={charts} />
      <FlowVolumeCard charts={charts} />
      <DurationCard charts={charts} />
    </div>
  )
}

export function AnalyticsCharts({ charts }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <StatusDistributionCard charts={charts} />
        <FlowVolumeCard charts={charts} />
        <DurationCard charts={charts} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <TimelineCard charts={charts} />
        <FailureTrendCard charts={charts} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <TopFailingFlowsCard charts={charts} />
        <HeatmapCard charts={charts} />
      </div>
    </div>
  )
}

function StatusDistributionCard({ charts }) {
  const data = charts?.statusBreakdown || []
  return (
    <ChartPanel title="Status Mix" description="Current success, failure, and in-flight distribution.">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius={70} outerRadius={110} paddingAngle={5}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={statusColors[index % statusColors.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartPanel>
  )
}

function FlowVolumeCard({ charts }) {
  const data = charts?.logsByFlow || []
  return (
    <ChartPanel title="Integration Flow Volume" description="Top flows by observed message count.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 30 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} angle={-18} textAnchor="end" interval={0} height={65} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#22d3ee" radius={[14, 14, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  )
}

function DurationCard({ charts }) {
  return (
    <Panel title="Execution Duration" description="Average and peak execution time from persisted records." className="chart-card">
      <div className="grid h-80 gap-4 content-center md:grid-cols-2">
        <div className="rounded-[22px] border border-slate-800 bg-slate-950/65 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Average Duration</div>
          <div className="mt-3 text-display text-3xl font-semibold text-white">
            {formatDuration(charts?.averageExecutionDurationMs)}
          </div>
        </div>
        <div className="rounded-[22px] border border-slate-800 bg-slate-950/65 p-5">
          <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Max Duration</div>
          <div className="mt-3 text-display text-3xl font-semibold text-white">
            {formatDuration(charts?.maxExecutionDurationMs)}
          </div>
        </div>
      </div>
    </Panel>
  )
}

function TimelineCard({ charts }) {
  const data = charts?.logsOverTime || []
  return (
    <ChartPanel title="Logs Over Time" description="Hourly volume and failure counts from the latest sync horizon.">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 10 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey="total" name="Total" stroke="#22d3ee" strokeWidth={2.5} dot={false} />
          <Line type="monotone" dataKey="failed" name="Failed" stroke="#fb7185" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartPanel>
  )
}

function FailureTrendCard({ charts }) {
  const data = charts?.failureTrend || []
  return (
    <ChartPanel title="Failure Trend" description="Daily failure signal for recent persisted message history.">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 10 }}>
          <CartesianGrid stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="failures" name="Failures" fill="#fb7185" radius={[12, 12, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartPanel>
  )
}

function TopFailingFlowsCard({ charts }) {
  const data = charts?.topFailingFlows || []
  return (
    <Panel title="Top Failing iFlows" description="Flows with the highest error count across the current tenant." className="chart-card">
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={item.name} className="rounded-[22px] border border-slate-800 bg-slate-950/65 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Rank {index + 1}</div>
                <div className="mt-1 text-sm font-semibold text-white">{item.name}</div>
              </div>
              <div className="text-display text-2xl font-semibold text-rose-300">{item.count}</div>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function HeatmapCard({ charts }) {
  const data = charts?.hourlyFailuresHeatmap || []
  return (
    <Panel title="Hourly Failure Heatmap" description="Failure density by hour of day." className="chart-card">
      <div className="grid grid-cols-4 gap-3 md:grid-cols-6">
        {Array.from({ length: 24 }, (_, hour) => {
          const item = data.find((entry) => entry.hour === hour)
          const failures = item?.failures || 0
          const opacity = Math.min(0.18 + failures * 0.12, 1)

          return (
            <div
              key={hour}
              className="rounded-[20px] border border-slate-800 p-4 text-center"
              style={{ background: `rgba(251, 113, 133, ${opacity})` }}
            >
              <div className="text-xs uppercase tracking-[0.18em] text-slate-200">{`${String(hour).padStart(2, '0')}:00`}</div>
              <div className="mt-2 text-display text-2xl font-semibold text-white">{failures}</div>
            </div>
          )
        })}
      </div>
    </Panel>
  )
}
