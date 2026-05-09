import { BellRing, CircleAlert, RefreshCw, Server, Sparkles } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { triggerManualSync } from '../../lib/api.js'
import { formatDateTime, formatRelativeTime } from '../../lib/formatters.js'
import { useAppState } from '../../state/AppStateContext.jsx'
import { useDashboardQuery } from '../../hooks/useDashboardQuery.js'

export default function Topbar({ onOpenSidebar }) {
  const queryClient = useQueryClient()
  const { selectedTenantId, setSelectedTenantId, tenantsQuery } = useAppState()
  const dashboardQuery = useDashboardQuery()

  const syncMutation = useMutation({
    mutationFn: () => triggerManualSync(selectedTenantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['persistence', selectedTenantId] })
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
    },
  })

  const sync = dashboardQuery.data?.sync
  const latestMessage = dashboardQuery.data?.latestMessage

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1800px] flex-col gap-4 px-4 py-4 md:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="glass-panel rounded-2xl p-3 text-slate-100 xl:hidden"
          >
            <Server size={18} />
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-300">Realtime Monitoring Workspace</p>
            <h2 className="mt-2 text-display text-2xl font-semibold text-white md:text-3xl">
              SAP Integration Suite Control Plane
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <span className="panel-chip inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-cyan-100">
                <Sparkles size={14} />
                Last sync {formatRelativeTime(sync?.lastSyncAt)}
              </span>
              <span className="panel-chip inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-slate-200">
                <BellRing size={14} />
                Latest message {latestMessage?.messageGuid || 'Awaiting data'}
              </span>
              {sync?.lastErrorMessage ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1.5 text-rose-200">
                  <CircleAlert size={14} />
                  {sync.lastErrorMessage}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedTenantId}
            onChange={(event) => setSelectedTenantId(event.target.value)}
            className="panel-input rounded-2xl px-4 py-3 text-sm outline-none transition focus:border-cyan-400/60"
          >
            {(tenantsQuery.data?.tenants || []).filter((tenant) => tenant.enabled).map((tenant) => (
              <option key={tenant.tenantId} value={tenant.tenantId}>
                {tenant.name} ({tenant.tenantId})
              </option>
            ))}
          </select>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
            <div className="font-medium text-white">{formatDateTime(sync?.lastSuccessAt)}</div>
            <div className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">Last successful sync</div>
          </div>
          <button
            type="button"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="inline-flex items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#22d3ee,#0ea5e9)] px-4 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            <RefreshCw size={16} className={syncMutation.isPending ? 'animate-spin' : ''} />
            {syncMutation.isPending ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>
      </div>
    </header>
  )
}
