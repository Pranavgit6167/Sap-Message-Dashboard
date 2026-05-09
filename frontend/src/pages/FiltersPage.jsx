import Panel from '../components/common/Panel.jsx'
import FilterToolbar from '../components/logs/FilterToolbar.jsx'
import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import { useAppState } from '../state/AppStateContext.jsx'

export default function FiltersPage() {
  const { filters } = useAppState()
  const dashboardQuery = useDashboardQuery()

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Filter Studio"
        title="Tune the active query without losing dashboard context"
        description="All dashboard pages consume the same shared filter state, so changes here immediately affect analytics, logs, and persistence views."
      >
        <FilterToolbar integrationFlows={dashboardQuery.data?.options?.integrationFlows || []} />
      </Panel>

      <Panel title="Current Filter Payload" description="The exact query state currently used against the backend API.">
        <pre className="overflow-auto rounded-[24px] border border-slate-800 bg-slate-950/70 p-5 text-sm leading-7 text-slate-200">
          {JSON.stringify(filters, null, 2)}
        </pre>
      </Panel>
    </div>
  )
}
