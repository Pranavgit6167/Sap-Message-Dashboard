import Panel from '../components/common/Panel.jsx'
import { useAppState } from '../state/AppStateContext.jsx'

export default function SettingsPage() {
  const { preferences, setPreferences } = useAppState()

  function toggle(key) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }))
  }

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Workspace Settings"
        title="Operator preferences"
        description="These settings are frontend-only preferences stored locally for the current user session on this machine."
      >
        <div className="space-y-4">
          <Preference
            label="Animations enabled"
            description="Keep motion transitions active for counters, route changes, and charts."
            checked={preferences.animationsEnabled}
            onToggle={() => toggle('animationsEnabled')}
          />
          <Preference
            label="Compact mode"
            description="Use denser content spacing for operators who work from smaller displays."
            checked={preferences.compactMode}
            onToggle={() => toggle('compactMode')}
          />
          <Preference
            label="Auto-expand failures"
            description="Prefer failure-heavy states in drilldown panels and alerts."
            checked={preferences.autoExpandFailures}
            onToggle={() => toggle('autoExpandFailures')}
          />
        </div>
      </Panel>
    </div>
  )
}

function Preference({ label, description, checked, onToggle }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-[24px] border border-slate-800 bg-slate-950/60 px-5 py-4">
      <div>
        <div className="text-sm font-semibold text-white">{label}</div>
        <div className="mt-1 text-sm text-slate-400">{description}</div>
      </div>
      <input type="checkbox" checked={checked} onChange={onToggle} className="h-5 w-5 accent-cyan-400" />
    </label>
  )
}
