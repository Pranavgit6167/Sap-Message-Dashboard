import { motion } from 'framer-motion'
import Panel from '../components/common/Panel.jsx'
import { useAppState } from '../state/AppStateContext.jsx'
import { formatDateTime, formatRelativeTime } from '../lib/formatters.js'
import { CheckCircle2, Server, Wifi, WifiOff } from 'lucide-react'

export default function TenantManagerPage() {
  const { selectedTenantId, setSelectedTenantId, tenantsQuery } = useAppState()
  const tenants = tenantsQuery.data?.tenants || []

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Tenant Manager"
        title="Multi-tenant control surface"
        description="The backend supports multiple tenants. Click an active tenant to switch the dashboard context. Disabled entries are pre-configured but not yet active."
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          {tenants.map((tenant, index) => {
            const isSelected = selectedTenantId === tenant.tenantId
            const isHealthy = tenant.health === 'healthy'

            return (
              <motion.button
                key={tenant.tenantId}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={tenant.enabled ? { y: -2 } : {}}
                onClick={() => tenant.enabled && setSelectedTenantId(tenant.tenantId)}
                className="relative overflow-hidden rounded-[22px] p-5 text-left transition-all duration-200"
                style={{
                  background: isSelected
                    ? 'linear-gradient(145deg, rgba(34,211,238,0.12), rgba(14,165,233,0.07))'
                    : 'rgba(8, 13, 28, 0.75)',
                  border: isSelected
                    ? '1px solid rgba(34,211,238,0.30)'
                    : '1px solid rgba(51, 65, 85, 0.35)',
                  boxShadow: isSelected
                    ? '0 0 28px rgba(34,211,238,0.10), inset 0 1px 0 rgba(34,211,238,0.06)'
                    : 'none',
                  opacity: tenant.enabled ? 1 : 0.50,
                  cursor: tenant.enabled ? 'pointer' : 'not-allowed',
                }}
              >
                {/* Top accent */}
                {isSelected && (
                  <div
                    className="absolute inset-x-0 top-0 h-px"
                    style={{
                      background: 'linear-gradient(90deg, rgba(34,211,238,0.80), rgba(14,165,233,0.40), transparent)',
                    }}
                  />
                )}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Icon */}
                    <div
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[14px]"
                      style={{
                        background: isSelected
                          ? 'rgba(34,211,238,0.12)'
                          : 'rgba(15, 23, 42, 0.80)',
                        border: isSelected
                          ? '1px solid rgba(34,211,238,0.22)'
                          : '1px solid rgba(51, 65, 85, 0.45)',
                        color: isSelected ? '#22d3ee' : '#64748b',
                      }}
                    >
                      <Server size={16} />
                    </div>

                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-600">
                        {tenant.tenantId}
                      </div>
                      <div className="mt-1 text-[15px] font-bold text-white">{tenant.name}</div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    {/* Health badge */}
                    <span
                      className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                      style={
                        !tenant.enabled
                          ? {
                              background: 'rgba(51,65,85,0.35)',
                              color: '#64748b',
                              border: '1px solid rgba(51,65,85,0.45)',
                            }
                          : isHealthy
                            ? {
                                background: 'rgba(16,185,129,0.12)',
                                color: '#6ee7b7',
                                border: '1px solid rgba(16,185,129,0.22)',
                              }
                            : {
                                background: 'rgba(245,158,11,0.12)',
                                color: '#fcd34d',
                                border: '1px solid rgba(245,158,11,0.22)',
                              }
                      }
                    >
                      {tenant.enabled
                        ? (isHealthy
                          ? <><Wifi size={10} /> healthy</>
                          : <><WifiOff size={10} /> degraded</>)
                        : 'not configured'}
                    </span>

                    {/* Selected badge */}
                    {isSelected && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-cyan-400">
                        <CheckCircle2 size={10} />
                        Active
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-4 border-t pt-3.5" style={{ borderColor: 'rgba(51,65,85,0.25)' }}>
                  <div>
                    <div className="text-[10px] text-slate-600">Last sync</div>
                    <div className="mt-0.5 text-[12px] font-medium text-slate-400">
                      {formatDateTime(tenant.lastSyncAt)}
                    </div>
                  </div>
                  {tenant.lastSyncAt && (
                    <div>
                      <div className="text-[10px] text-slate-600">Ago</div>
                      <div className="mt-0.5 text-[12px] font-medium text-slate-400">
                        {formatRelativeTime(tenant.lastSyncAt)}
                      </div>
                    </div>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </Panel>
    </div>
  )
}
