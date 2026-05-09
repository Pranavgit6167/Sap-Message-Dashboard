import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchDashboard, fetchPersistence } from '../lib/api.js'
import { useAppState } from '../state/AppStateContext.jsx'

export function useDashboardQuery() {
  const { selectedTenantId, filters } = useAppState()

  const params = useMemo(
    () => ({
      tenantId: selectedTenantId,
      ...filters,
      errorOnly: filters.errorOnly ? 'true' : 'false',
    }),
    [filters, selectedTenantId]
  )

  return useQuery({
    queryKey: ['dashboard', params],
    queryFn: () => fetchDashboard(params),
    enabled: Boolean(selectedTenantId),
    placeholderData: (previous) => previous,
  })
}

export function usePersistenceQuery() {
  const { selectedTenantId } = useAppState()

  return useQuery({
    queryKey: ['persistence', selectedTenantId],
    queryFn: () => fetchPersistence({ tenantId: selectedTenantId }),
    enabled: Boolean(selectedTenantId),
  })
}
