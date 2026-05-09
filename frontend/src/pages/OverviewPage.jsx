import { Activity, DatabaseZap, ShieldAlert, Timer } from 'lucide-react'
import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import OverviewHero from '../components/dashboard/OverviewHero.jsx'
import { OverviewCharts } from '../components/dashboard/ObservabilityCharts.jsx'
import Panel from '../components/common/Panel.jsx'
import StatCard from '../components/common/StatCard.jsx'
import { formatDateTime } from '../lib/formatters.js'

export default function OverviewPage() {
  const dashboardQuery = useDashboardQuery()
  const dashboard = dashboardQuery.data

  return (
    <div className="space-y-6">
      <OverviewHero dashboard={dashboard} />

      <div className="grid gap-4 xl:grid-cols-4">
        <StatCard title="Inserted Last Sync" value={dashboard?.sync?.lastInsertedCount || 0} icon={DatabaseZap} tone="cyan" />
        <StatCard title="Updated Last Sync" value={dashboard?.sync?.lastUpdatedCount || 0} icon={Activity} tone="emerald" />
        <StatCard title="Last Sync Status" value={dashboard?.sync?.status || 'healthy'} icon={ShieldAlert} tone={dashboard?.sync?.status === 'healthy' ? 'emerald' : 'rose'} />
        <StatCard title="Poll Interval" value={`${(dashboard?.sync?.pollIntervalMs || 15000) / 1000}s`} icon={Timer} tone="amber" />
      </div>

      <OverviewCharts charts={dashboard?.charts} />

      <Panel
        eyebrow="Sync Timeline"
        title="Realtime operational summary"
        description="A condensed view of when the tenant last synchronized and which message currently leads the timeline."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <SummaryTile label="Last Sync Attempt" value={formatDateTime(dashboard?.sync?.lastSyncAt)} />
          <SummaryTile label="Last Success" value={formatDateTime(dashboard?.sync?.lastSuccessAt)} />
          <SummaryTile label="Latest Message GUID" value={dashboard?.latestMessage?.messageGuid || 'N/A'} />
        </div>
      </Panel>
    </div>
  )
}

function SummaryTile({ label, value }) {
  return (
    <div className="rounded-[24px] border border-slate-800 bg-slate-950/65 p-5">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-3 text-sm font-semibold text-white">{value}</div>
    </div>
  )
}
