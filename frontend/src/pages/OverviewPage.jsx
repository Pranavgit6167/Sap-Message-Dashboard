import { Activity, DatabaseZap, ShieldAlert, Timer } from 'lucide-react'
import { motion } from 'framer-motion'
import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import OverviewHero from '../components/dashboard/OverviewHero.jsx'
import { OverviewCharts } from '../components/dashboard/ObservabilityCharts.jsx'
import Panel from '../components/common/Panel.jsx'
import StatCard from '../components/common/StatCard.jsx'
import { formatDateTime, formatRelativeTime } from '../lib/formatters.js'

export default function OverviewPage() {
  const dashboardQuery = useDashboardQuery()
  const dashboard = dashboardQuery.data

  return (
    <div className="space-y-6">
      <OverviewHero dashboard={dashboard} />

      {/* Sync stats row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Inserted Last Sync"
          value={(dashboard?.sync?.lastInsertedCount || 0).toLocaleString()}
          caption="New records persisted"
          icon={DatabaseZap}
          tone="cyan"
        />
        <StatCard
          title="Updated Last Sync"
          value={(dashboard?.sync?.lastUpdatedCount || 0).toLocaleString()}
          caption="Existing records refreshed"
          icon={Activity}
          tone="emerald"
        />
        <StatCard
          title="Sync Status"
          value={dashboard?.sync?.status || 'healthy'}
          caption="Scheduler health state"
          icon={ShieldAlert}
          tone={dashboard?.sync?.status === 'healthy' ? 'emerald' : 'rose'}
        />
        <StatCard
          title="Poll Interval"
          value={`${(dashboard?.sync?.pollIntervalMs || 15000) / 1000}s`}
          caption="Background sync cadence"
          icon={Timer}
          tone="amber"
        />
      </div>

      {/* Charts */}
      <OverviewCharts charts={dashboard?.charts} />

      {/* Sync Timeline */}
      <Panel
        eyebrow="Sync Timeline"
        title="Realtime operational summary"
        description="When the tenant last synchronized and which message leads the timeline."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryTile
            label="Last Sync Attempt"
            value={formatDateTime(dashboard?.sync?.lastSyncAt)}
            sub={formatRelativeTime(dashboard?.sync?.lastSyncAt)}
          />
          <SummaryTile
            label="Last Success"
            value={formatDateTime(dashboard?.sync?.lastSuccessAt)}
            sub={formatRelativeTime(dashboard?.sync?.lastSuccessAt)}
            highlight={!!dashboard?.sync?.lastSuccessAt}
          />
          <SummaryTile
            label="Latest Message GUID"
            value={dashboard?.latestMessage?.messageGuid || 'N/A'}
            mono
          />
        </div>
      </Panel>
    </div>
  )
}

function SummaryTile({ label, value, sub, mono = false, highlight = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[20px] p-5 transition-all"
      style={{
        background: highlight
          ? 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(5,150,105,0.04))'
          : 'rgba(8, 13, 28, 0.70)',
        border: highlight
          ? '1px solid rgba(16,185,129,0.20)'
          : '1px solid rgba(51, 65, 85, 0.35)',
      }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-600">
        {label}
      </div>
      <div
        className="mt-2.5 text-[13px] font-semibold text-white leading-relaxed break-all"
        style={mono ? { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: '11px' } : {}}
      >
        {value}
      </div>
      {sub && (
        <div className="mt-1.5 text-[11px] text-slate-600">
          {sub}
        </div>
      )}
    </motion.div>
  )
}
