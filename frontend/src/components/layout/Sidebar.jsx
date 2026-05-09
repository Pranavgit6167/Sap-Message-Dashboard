import { Activity, BarChart3, Database, Filter, Settings, ShieldCheck, Waypoints, Workflow } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/overview', label: 'Overview', icon: Activity },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/logs', label: 'Logs Explorer', icon: Workflow },
  { to: '/filters', label: 'Filters', icon: Filter },
  { to: '/persistence', label: 'Persistence', icon: Database },
  { to: '/tenants', label: 'Tenant Manager', icon: Waypoints },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ mobileOpen, onNavigate }) {
  return (
    <>
      <aside className="glass-panel sticky top-0 hidden h-screen w-76 shrink-0 xl:flex xl:flex-col">
        <SidebarContent onNavigate={onNavigate} />
      </aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 bg-slate-950/70 xl:hidden" onClick={onNavigate}>
          <aside
            className="glass-panel h-full w-80"
            onClick={(event) => event.stopPropagation()}
          >
            <SidebarContent onNavigate={onNavigate} />
          </aside>
        </div>
      ) : null}
    </>
  )
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col px-5 py-6">
      <div className="rounded-[28px] border border-cyan-400/10 bg-cyan-400/6 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#22d3ee,#0ea5e9)] shadow-[0_18px_40px_rgba(14,165,233,0.28)]">
            <ShieldCheck size={24} className="text-slate-950" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">SAP Monitor</p>
            <h1 className="mt-1 text-display text-lg font-semibold text-white">Observability Suite</h1>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-300">
          Realtime tenant-aware monitoring for Message Processing Logs, diagnostics, and persistence health.
        </p>
      </div>

      <nav className="mt-6 flex-1 space-y-2">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-cyan-400/12 text-white ring-1 ring-cyan-400/22'
                  : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100'
              }`
            }
          >
            <span className="rounded-xl bg-slate-900/80 p-2 ring-1 ring-slate-700/70">
              <Icon size={16} />
            </span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="rounded-[24px] border border-slate-800 bg-slate-950/60 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">Enterprise UX</p>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Dynamic charts, fast drilldowns, sticky navigation, and websocket-backed refresh without full page reloads.
        </p>
      </div>
    </div>
  )
}
