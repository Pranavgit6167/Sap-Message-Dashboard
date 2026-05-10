import {
  Activity,
  BarChart3,
  Database,
  Filter,
  Settings,
  ShieldCheck,
  Waypoints,
  Workflow,
  Zap,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/overview', label: 'Overview', icon: Activity, description: 'Health & KPIs' },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, description: 'Charts & trends' },
  { to: '/logs', label: 'Logs Explorer', icon: Workflow, description: 'Search & drilldown' },
  { to: '/filters', label: 'Filter Studio', icon: Filter, description: 'Query builder' },
  { to: '/persistence', label: 'Persistence', icon: Database, description: 'Cache & sync' },
  { to: '/tenants', label: 'Tenant Manager', icon: Waypoints, description: 'Multi-tenant' },
  { to: '/settings', label: 'Settings', icon: Settings, description: 'Preferences' },
]

export default function Sidebar({ mobileOpen, onNavigate }) {
  return (
    <>
      <aside
        className="glass-panel sticky top-0 hidden h-screen shrink-0 xl:flex xl:flex-col"
        style={{ width: '268px' }}
      >
        <SidebarContent onNavigate={onNavigate} />
      </aside>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 xl:hidden"
          style={{ background: 'rgba(2, 11, 24, 0.75)', backdropFilter: 'blur(4px)' }}
          onClick={onNavigate}
        >
          <aside
            className="glass-panel h-full"
            style={{ width: '280px' }}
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
    <div className="flex h-full flex-col overflow-y-auto px-4 py-5">
      {/* ─── LTM Brand Header ─────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-[22px] p-4"
        style={{
          background: 'linear-gradient(145deg, rgba(6,36,60,0.90) 0%, rgba(4,22,44,0.95) 100%)',
          border: '1px solid rgba(34,211,238,0.18)',
          boxShadow: '0 0 32px rgba(34,211,238,0.10), inset 0 1px 0 rgba(34,211,238,0.08)',
        }}
      >
        {/* Ambient glow */}
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(34,211,238,0.12), transparent 70%)' }}
        />

        <div className="flex items-center gap-3">
          {/* Logo */}
          <div className="relative flex-shrink-0">
            <div
              className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(34,211,238,0.15), rgba(14,165,233,0.10))',
                border: '1px solid rgba(34,211,238,0.30)',
                boxShadow: '0 0 20px rgba(34,211,238,0.20)',
              }}
            >
              <img
                src="/ltm-logo.png"
                alt="LTM"
                className="h-8 w-8 object-contain"
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }}
              />
              <div
                className="hidden h-8 w-8 items-center justify-center"
                style={{ display: 'none' }}
              >
                <ShieldCheck size={20} className="text-cyan-300" />
              </div>
            </div>
            {/* Live indicator */}
            <div
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full"
              style={{
                background: '#22d3ee',
                boxShadow: '0 0 8px rgba(34,211,238,0.8)',
                animation: 'pulseGlow 2.5s ease-in-out infinite',
              }}
            />
          </div>

          <div className="min-w-0">
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.32em]"
              style={{ color: 'rgba(34,211,238,0.75)' }}
            >
              LTM Platform
            </p>
            <h1
              className="text-display mt-0.5 truncate text-[15px] font-bold leading-tight text-white"
            >
              SAP Monitor
            </h1>
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-[1.65] text-slate-400">
          Enterprise-grade realtime monitoring for SAP Integration Suite message flows.
        </p>
      </div>

      {/* ─── Navigation ───────────────────────────────────── */}
      <nav className="mt-5 flex-1 space-y-1">
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.30em] text-slate-600">
          Navigation
        </p>
        {navItems.map(({ to, label, icon: Icon, description }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-[16px] px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'nav-active text-white'
                  : 'border border-transparent text-slate-400 hover:bg-slate-900/60 hover:text-slate-100'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl transition-all duration-200"
                  style={
                    isActive
                      ? {
                          background: 'linear-gradient(135deg, rgba(34,211,238,0.22), rgba(14,165,233,0.16))',
                          border: '1px solid rgba(34,211,238,0.28)',
                          color: '#22d3ee',
                        }
                      : {
                          background: 'rgba(15, 23, 42, 0.80)',
                          border: '1px solid rgba(51, 65, 85, 0.60)',
                          color: '#64748b',
                        }
                  }
                >
                  <Icon size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-tight">{label}</div>
                  <div className="mt-0.5 text-[10px] leading-tight text-slate-500 group-hover:text-slate-400">
                    {description}
                  </div>
                </div>
                {isActive && (
                  <div
                    className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                    style={{ background: '#22d3ee', boxShadow: '0 0 6px rgba(34,211,238,0.7)' }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ─── Footer / Status ──────────────────────────────── */}
      <div
        className="mt-4 rounded-[18px] p-4"
        style={{
          background: 'rgba(8, 15, 30, 0.70)',
          border: '1px solid rgba(51, 65, 85, 0.35)',
        }}
      >
        <div className="flex items-center gap-2">
          <Zap size={12} className="text-cyan-400" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-500">
            Enterprise UX
          </p>
        </div>
        <p className="mt-2 text-[11px] leading-[1.7] text-slate-500">
          WebSocket-backed live sync · Virtual scroll · Multi-tenant · SAP MPL APIs
        </p>
      </div>
    </div>
  )
}
