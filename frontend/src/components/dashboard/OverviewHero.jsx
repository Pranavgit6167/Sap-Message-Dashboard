import { Activity, CheckCircle2, CircleX, LoaderCircle } from 'lucide-react'
import StatCard from '../common/StatCard.jsx'
import Panel from '../common/Panel.jsx'
import { formatDateTime } from '../../lib/formatters.js'

export default function OverviewHero({ dashboard }) {
  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Tenant Health"
        title="Production-style observability for SAP message processing"
        description="Fast incident triage, cache-aware drilldowns, and realtime visibility into new messages, failures, and integration flow behavior."
      >
        <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total Logs" value={dashboard?.total || 0} icon={Activity} tone="cyan" />
            <StatCard title="Successful" value={dashboard?.success || 0} icon={CheckCircle2} tone="emerald" />
            <StatCard title="Failed" value={dashboard?.failed || 0} icon={CircleX} tone="rose" />
            <StatCard title="Running" value={dashboard?.running || 0} icon={LoaderCircle} tone="amber" />
          </div>
          <div className="chart-card rounded-[24px] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">Live Snapshot</p>
            <div className="mt-5 space-y-4">
              <div>
                <div className="text-sm text-slate-400">Latest message</div>
                <div className="mt-1 break-all text-sm font-semibold text-white">
                  {dashboard?.latestMessage?.messageGuid || 'No messages available'}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Last Sync</div>
                  <div className="mt-2 text-sm font-medium text-white">{formatDateTime(dashboard?.sync?.lastSuccessAt)}</div>
                </div>
                <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-500">Failure Rate</div>
                  <div className="mt-2 text-sm font-medium text-white">{dashboard?.tenantHealth?.failedRate || 0}%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Panel>
    </div>
  )
}
