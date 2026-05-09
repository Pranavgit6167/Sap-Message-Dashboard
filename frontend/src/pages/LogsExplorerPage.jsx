import { useEffect } from 'react'
import Panel from '../components/common/Panel.jsx'
import FilterToolbar from '../components/logs/FilterToolbar.jsx'
import VirtualizedLogsTable from '../components/logs/VirtualizedLogsTable.jsx'
import LogDetailPanel from '../components/logs/LogDetailPanel.jsx'
import { useDashboardQuery } from '../hooks/useDashboardQuery.js'
import { useAppState } from '../state/AppStateContext.jsx'

export default function LogsExplorerPage() {
  const { selectedGuid, setSelectedGuid } = useAppState()
  const dashboardQuery = useDashboardQuery()
  const dashboard = dashboardQuery.data

  useEffect(() => {
    if (!selectedGuid && dashboard?.logs?.length) {
      setSelectedGuid(dashboard.logs[0].messageGuid)
    }
  }, [dashboard?.logs, selectedGuid, setSelectedGuid])

  return (
    <div className="space-y-6">
      <Panel
        eyebrow="Logs Explorer"
        title="Searchable, sortable message history"
        description="Tenant-scoped paging, virtual scrolling, sticky headers, and realtime synchronization from SAP background polling."
      >
        <FilterToolbar integrationFlows={dashboard?.options?.integrationFlows || []} />
      </Panel>

      <div className="grid gap-6 2xl:grid-cols-[minmax(820px,1.7fr)_minmax(460px,0.9fr)]">
        <Panel
          title="Persisted Message Logs"
          description={`${dashboard?.pagination?.totalRecords || 0} records match the current filter set.`}
        >
          <VirtualizedLogsTable
            logs={dashboard?.logs || []}
            pagination={dashboard?.pagination || { page: 1, limit: 25, totalPages: 1, totalRecords: 0 }}
            loading={dashboardQuery.isLoading}
          />
        </Panel>
        <LogDetailPanel />
      </div>
    </div>
  )
}
