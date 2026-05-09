import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import { AnalyticsCharts } from '../components/dashboard/ObservabilityCharts.jsx'
import Panel from '../components/common/Panel.jsx'

export default function AnalyticsPage() {
  const dashboardQuery = useDashboardQuery()

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Advanced Analytics"
        title="Failure trends, volume distribution, and execution timing"
        description="These analytics are derived from persisted MongoDB history rather than only the current SAP screen, giving longer-lived observability context."
      />
      <AnalyticsCharts charts={dashboardQuery.data?.charts} />
    </div>
  )
}
