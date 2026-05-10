import { BellRing, CircleAlert, Menu, RefreshCw, Server, Sparkles, Zap } from 'lucide-react'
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
  const enabledTenants = (tenantsQuery.data?.tenants || []).filter((t) => t.enabled)

  return (
    <header
      className="sticky top-0 z-30"
      style={{
        background: 'rgba(4, 9, 20, 0.85)',
        backdropFilter: 'blur(24px) saturate(1.5)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.08)',
        boxShadow: '0 1px 0 rgba(148, 163, 184, 0.04), 0 8px 32px rgba(2, 6, 23, 0.35)',
      }}
    >
      <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-4 px-5 py-3 md:px-8">
        {/* ─── Left: Mobile menu + Title ──────────────────── */}
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            id="mobile-menu-btn"
            onClick={onOpenSidebar}
            className="flex-shrink-0 rounded-[14px] p-2.5 text-slate-300 transition-all hover:bg-slate-800/60 hover:text-white xl:hidden"
            aria-label="Open navigation"
          >
            <Menu size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.30em] text-cyan-400 sm:block">
                Realtime Monitoring
              </p>
              {/* Live dot */}
              <span
                className="hidden h-1.5 w-1.5 flex-shrink-0 rounded-full sm:block"
                style={{ background: '#22d3ee', boxShadow: '0 0 6px rgba(34,211,238,0.75)', animation: 'pulseGlow 2.5s ease-in-out infinite' }}
              />
            </div>
            <h2 className="text-display mt-0.5 truncate text-lg font-bold text-white leading-tight md:text-xl">
              SAP Integration Suite Control Plane
            </h2>
          </div>
        </div>

        {/* ─── Center: Status chips ────────────────────────── */}
        <div className="hidden items-center gap-2 lg:flex">
          <div
            className="panel-chip flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-cyan-200"
          >
            <Sparkles size={12} className="text-cyan-400" />
            <span>Synced {formatRelativeTime(sync?.lastSyncAt)}</span>
          </div>
          {latestMessage?.messageGuid && (
            <div
              className="panel-chip flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-slate-300"
            >
              <BellRing size={12} className="text-slate-400" />
              <span className="max-w-[180px] truncate">{latestMessage.messageGuid}</span>
            </div>
          )}
          {sync?.lastErrorMessage && (
            <div className="flex items-center gap-2 rounded-full border border-rose-400/25 bg-rose-400/10 px-3 py-1.5 text-xs font-medium text-rose-300">
              <CircleAlert size={12} />
              <span className="max-w-[160px] truncate">{sync.lastErrorMessage}</span>
            </div>
          )}
        </div>

        {/* ─── Right: Controls ─────────────────────────────── */}
        <div className="flex flex-shrink-0 items-center gap-2.5">
          {/* Tenant Select */}
          {enabledTenants.length > 0 && (
            <select
              id="tenant-selector"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="panel-input hidden rounded-[14px] px-3.5 py-2.5 text-sm outline-none sm:block"
              aria-label="Select tenant"
            >
              {enabledTenants.map((tenant) => (
                <option key={tenant.tenantId} value={tenant.tenantId}>
                  {tenant.name} ({tenant.tenantId})
                </option>
              ))}
            </select>
          )}

          {/* Last Sync timestamp */}
          <div
            className="hidden flex-col text-right lg:flex"
            style={{
              background: 'rgba(10, 16, 32, 0.70)',
              border: '1px solid rgba(51, 65, 85, 0.55)',
              borderRadius: '14px',
              padding: '8px 14px',
            }}
          >
            <div className="text-sm font-semibold leading-tight text-white">
              {formatDateTime(sync?.lastSuccessAt)}
            </div>
            <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              Last success
            </div>
          </div>

          {/* Sync button */}
          <button
            id="sync-now-btn"
            type="button"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="inline-flex items-center gap-2 rounded-[14px] px-4 py-2.5 text-sm font-semibold text-slate-950 transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              background: syncMutation.isPending
                ? 'linear-gradient(135deg, #22c4db, #0c8fa3)'
                : 'linear-gradient(135deg, #22d3ee, #0ea5e9)',
              boxShadow: syncMutation.isPending
                ? 'none'
                : '0 0 20px rgba(34,211,238,0.30), 0 4px 12px rgba(14,165,233,0.25)',
            }}
          >
            <RefreshCw size={14} className={syncMutation.isPending ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">
              {syncMutation.isPending ? 'Syncing…' : 'Sync Now'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
