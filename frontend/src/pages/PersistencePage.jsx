import Panel from '../components/common/Panel.jsx'
import StatCard from '../components/common/StatCard.jsx'
import { usePersistenceQuery } from '../hooks/useDashboardQuery.js'
import { formatDateTime } from '../lib/formatters.js'
import { Archive, Database, RefreshCw } from 'lucide-react'

export default function PersistencePage() {
  const persistenceQuery = usePersistenceQuery()
  const data = persistenceQuery.data

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard title="Persisted Logs" value={data?.totalLogs || 0} icon={Database} tone="cyan" />
        <StatCard title="Enriched Logs" value={data?.enrichedLogs || 0} icon={Archive} tone="emerald" />
        <StatCard title="Summary Cache Only" value={data?.summaryOnlyLogs || 0} icon={RefreshCw} tone="amber" />
      </div>

      <Panel
        eyebrow="Persistence Health"
        title="Cache and sync state"
        description="This view reflects the Mongo persistence layer and the tenant sync scheduler state."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Item label="Last sync attempt" value={formatDateTime(data?.syncState?.lastSyncAt)} />
          <Item label="Last success" value={formatDateTime(data?.syncState?.lastSuccessAt)} />
          <Item label="Last error" value={formatDateTime(data?.syncState?.lastErrorAt)} />
          <Item label="Newest message" value={data?.syncState?.newestMessageGuid || 'N/A'} />
        </div>
        <div className="mt-5 rounded-[24px] border border-slate-800 bg-slate-950/70 p-5 text-sm text-slate-300">
          {data?.syncState?.lastErrorMessage || 'No sync errors recorded for the active tenant.'}
        </div>
      </Panel>
    </div>
  )
}

function Item({ label, value }) {
  return (
    <div className="rounded-[22px] border border-slate-800 bg-slate-950/60 p-4">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-2 text-sm font-semibold text-white">{value}</div>
    </div>
  )
}
