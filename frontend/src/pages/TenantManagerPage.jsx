import Panel from '../components/common/Panel.jsx'
import { useAppState } from '../state/AppStateContext.jsx'
import { formatDateTime } from '../lib/formatters.js'

export default function TenantManagerPage() {
  const { selectedTenantId, setSelectedTenantId, tenantsQuery } = useAppState()
  const tenants = tenantsQuery.data?.tenants || []

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Tenant Manager"
        title="Multi-tenant-ready control surface"
        description="The backend is structured for four tenants. Only configured tenants are active today, but the switcher and API contract already support future expansion."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          {tenants.map((tenant) => (
            <button
              key={tenant.tenantId}
              type="button"
              onClick={() => tenant.enabled && setSelectedTenantId(tenant.tenantId)}
              className={`rounded-[24px] border p-5 text-left transition ${
                selectedTenantId === tenant.tenantId
                  ? 'border-cyan-400/40 bg-cyan-400/8'
                  : 'border-slate-800 bg-slate-950/60'
              } ${tenant.enabled ? 'hover:border-cyan-400/30' : 'opacity-55'}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{tenant.tenantId}</div>
                  <div className="mt-2 text-lg font-semibold text-white">{tenant.name}</div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  tenant.enabled
                    ? tenant.health === 'healthy'
                      ? 'bg-emerald-400/12 text-emerald-300'
                      : 'bg-amber-400/12 text-amber-200'
                    : 'bg-slate-700/40 text-slate-400'
                }`}>
                  {tenant.enabled ? tenant.health : 'not configured'}
                </span>
              </div>
              <div className="mt-4 text-sm text-slate-400">Last sync: {formatDateTime(tenant.lastSyncAt)}</div>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  )
}
