import { motion } from 'framer-motion'
import Panel from '../components/common/Panel.jsx'
import StatCard from '../components/common/StatCard.jsx'
import { usePersistenceQuery } from '../hooks/useDashboardQuery.js'
import { formatDateTime, formatRelativeTime } from '../lib/formatters.js'
import { Archive, Database, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react'

export default function PersistencePage() {
  const persistenceQuery = usePersistenceQuery()
  const data = persistenceQuery.data
  const hasError = !!data?.syncState?.lastErrorMessage

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Persisted Logs"
          value={(data?.totalLogs || 0).toLocaleString()}
          caption="Total records in MongoDB"
          icon={Database}
          tone="cyan"
        />
        <StatCard
          title="Enriched Logs"
          value={(data?.enrichedLogs || 0).toLocaleString()}
          caption="With full SAP detail data"
          icon={Archive}
          tone="emerald"
        />
        <StatCard
          title="Summary Cache Only"
          value={(data?.summaryOnlyLogs || 0).toLocaleString()}
          caption="Awaiting detail enrichment"
          icon={RefreshCw}
          tone="amber"
        />
      </div>

      <Panel
        eyebrow="Persistence Health"
        title="Cache and sync state"
        description="Reflects the MongoDB persistence layer and the tenant sync scheduler state."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Item
            label="Last sync attempt"
            value={formatDateTime(data?.syncState?.lastSyncAt)}
            sub={formatRelativeTime(data?.syncState?.lastSyncAt)}
          />
          <Item
            label="Last success"
            value={formatDateTime(data?.syncState?.lastSuccessAt)}
            sub={formatRelativeTime(data?.syncState?.lastSuccessAt)}
            highlight="success"
          />
          <Item
            label="Last error"
            value={formatDateTime(data?.syncState?.lastErrorAt)}
            sub={formatRelativeTime(data?.syncState?.lastErrorAt)}
            highlight={data?.syncState?.lastErrorAt ? 'warning' : null}
          />
          <Item
            label="Newest message"
            value={data?.syncState?.newestMessageGuid || 'N/A'}
            mono
          />
        </div>

        {/* Sync error banner */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-4 flex items-start gap-3 rounded-[18px] px-4 py-4"
          style={{
            background: hasError
              ? 'rgba(244,63,94,0.07)'
              : 'rgba(16,185,129,0.06)',
            border: hasError
              ? '1px solid rgba(244,63,94,0.20)'
              : '1px solid rgba(16,185,129,0.18)',
          }}
        >
          {hasError
            ? <AlertTriangle size={15} className="mt-0.5 flex-shrink-0 text-rose-400" />
            : <CheckCircle2 size={15} className="mt-0.5 flex-shrink-0 text-emerald-400" />
          }
          <p className="text-sm leading-relaxed" style={{ color: hasError ? '#fda4af' : '#6ee7b7' }}>
            {data?.syncState?.lastErrorMessage || 'No sync errors recorded for the active tenant.'}
          </p>
        </motion.div>
      </Panel>
    </div>
  )
}

function Item({ label, value, sub, mono = false, highlight = null }) {
  const highlightStyles = {
    success: {
      bg: 'rgba(16,185,129,0.07)',
      border: '1px solid rgba(16,185,129,0.18)',
    },
    warning: {
      bg: 'rgba(244,63,94,0.07)',
      border: '1px solid rgba(244,63,94,0.18)',
    },
  }

  const style = highlight ? highlightStyles[highlight] : {
    background: 'rgba(8, 13, 28, 0.70)',
    border: '1px solid rgba(51, 65, 85, 0.32)',
  }

  return (
    <div className="rounded-[18px] p-4" style={style}>
      <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-600">
        {label}
      </div>
      <div
        className="mt-2 text-[13px] font-semibold text-white break-all"
        style={mono ? { fontFamily: "'JetBrains Mono', ui-monospace, monospace", fontSize: '11px' } : {}}
      >
        {value}
      </div>
      {sub && (
        <div className="mt-1 text-[11px] text-slate-600">{sub}</div>
      )}
    </div>
  )
}
