import { motion } from 'framer-motion'
import Panel from '../components/common/Panel.jsx'
import { useAppState } from '../state/AppStateContext.jsx'
import { CheckCircle2, Circle } from 'lucide-react'

export default function SettingsPage() {
  const { preferences, setPreferences } = useAppState()

  function toggle(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }

  const preferenceItems = [
    {
      key: 'animationsEnabled',
      label: 'Animations enabled',
      description: 'Keep motion transitions active for counters, route changes, and charts. Disable for reduced motion accessibility.',
    },
    {
      key: 'compactMode',
      label: 'Compact mode',
      description: 'Use denser content spacing for operators working from smaller displays or high-density screens.',
    },
    {
      key: 'autoExpandFailures',
      label: 'Auto-expand failures',
      description: 'Automatically expand error sections in detail panels when a failed message is selected.',
    },
  ]

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Workspace Settings"
        title="Operator preferences"
        description="Frontend-only preferences stored locally in this browser session. No backend calls required."
      >
        <div className="space-y-3">
          {preferenceItems.map(({ key, label, description }, index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <Preference
                label={label}
                description={description}
                checked={preferences[key]}
                onToggle={() => toggle(key)}
                id={`pref-${key}`}
              />
            </motion.div>
          ))}
        </div>
      </Panel>

      <Panel eyebrow="About" title="Platform information">
        <div className="grid gap-3 sm:grid-cols-3">
          <InfoTile label="Version" value="1.0.0" />
          <InfoTile label="Architecture" value="React + Vite" />
          <InfoTile label="Data Source" value="SAP MPL APIs + MongoDB" />
        </div>
      </Panel>
    </div>
  )
}

function Preference({ label, description, checked, onToggle, id }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-5 rounded-[20px] p-4 transition-all duration-200"
      style={{
        background: checked
          ? 'linear-gradient(135deg, rgba(34,211,238,0.07), rgba(14,165,233,0.04))'
          : 'rgba(8, 13, 28, 0.70)',
        border: checked
          ? '1px solid rgba(34,211,238,0.22)'
          : '1px solid rgba(51, 65, 85, 0.35)',
      }}
    >
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-white">{label}</div>
        <div className="mt-1.5 text-[12px] leading-relaxed text-slate-500">{description}</div>
      </div>

      {/* Custom toggle */}
      <div className="relative flex-shrink-0 mt-0.5">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={onToggle}
          className="sr-only"
        />
        <div
          className="flex h-6 w-10 items-center rounded-full transition-all duration-300 px-0.5"
          style={{
            background: checked
              ? 'linear-gradient(135deg, rgba(34,211,238,0.35), rgba(14,165,233,0.25))'
              : 'rgba(30, 41, 59, 0.80)',
            border: checked
              ? '1px solid rgba(34,211,238,0.45)'
              : '1px solid rgba(51, 65, 85, 0.50)',
            boxShadow: checked ? '0 0 12px rgba(34,211,238,0.20)' : 'none',
          }}
        >
          <div
            className="h-4 w-4 rounded-full transition-all duration-300"
            style={{
              background: checked ? '#22d3ee' : '#475569',
              transform: checked ? 'translateX(16px)' : 'translateX(0)',
              boxShadow: checked ? '0 0 8px rgba(34,211,238,0.50)' : 'none',
            }}
          />
        </div>
      </div>
    </label>
  )
}

function InfoTile({ label, value }) {
  return (
    <div
      className="rounded-[18px] p-4"
      style={{
        background: 'rgba(8, 13, 28, 0.70)',
        border: '1px solid rgba(51, 65, 85, 0.32)',
      }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-600">{label}</div>
      <div className="mt-2 text-[13px] font-semibold text-white">{value}</div>
    </div>
  )
}
