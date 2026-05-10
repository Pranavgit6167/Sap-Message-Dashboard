import { motion } from 'framer-motion'
import Panel from '../components/common/Panel.jsx'
import FilterToolbar from '../components/logs/FilterToolbar.jsx'
import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import { useAppState } from '../state/AppStateContext.jsx'
import JsonViewer from '../components/common/JsonViewer.jsx'

export default function FiltersPage() {
  const { filters } = useAppState()
  const dashboardQuery = useDashboardQuery()

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Filter Studio"
        title="Tune the active query"
        description="All dashboard pages consume the same shared filter state — changes here immediately affect analytics, logs, and persistence views."
      >
        <FilterToolbar integrationFlows={dashboardQuery.data?.options?.integrationFlows || []} />
      </Panel>

      <Panel
        eyebrow="Query Inspector"
        title="Active filter payload"
        description="The exact query state currently applied to the backend API."
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <JsonViewer value={filters} label="Current Filters" />
        </motion.div>
      </Panel>
    </div>
  )
}
