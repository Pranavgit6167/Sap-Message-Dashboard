import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import { AnalyticsCharts } from '../components/dashboard/ObservabilityCharts.jsx'
import Panel from '../components/common/Panel.jsx'

export default function AnalyticsPage() {
  const dashboardQuery = useDashboardQuery()

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Advanced Analytics"
        title="Failure trends, volume distribution & timing"
        description="Analytics derived from persisted MongoDB history — longer-lived context beyond the current SAP MPL screen window."
      />
      <AnalyticsCharts charts={dashboardQuery.data?.charts} />
    </div>
  )
}
