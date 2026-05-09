import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchTenants } from '../lib/api.js'

const AppStateContext = createContext(null)

const defaultFilters = {
  search: '',
  status: 'ALL',
  integrationFlow: '',
  dateFrom: '',
  dateTo: '',
  errorOnly: false,
  page: 1,
  limit: 25,
  sortBy: 'startTime',
  sortOrder: 'desc',
}

const defaultPreferences = {
  animationsEnabled: true,
  compactMode: false,
  autoExpandFailures: true,
}

function readStoredPreferences() {
  try {
    const stored = window.localStorage.getItem('sap-monitor-preferences')
    return stored ? { ...defaultPreferences, ...JSON.parse(stored) } : defaultPreferences
  } catch (error) {
    return defaultPreferences
  }
}

export function AppStateProvider({ children }) {
  const [selectedTenantId, setSelectedTenantId] = useState('tenant1')
  const [filters, setFilters] = useState(defaultFilters)
  const [selectedGuid, setSelectedGuid] = useState('')
  const [preferences, setPreferences] = useState(readStoredPreferences)

  const tenantsQuery = useQuery({
    queryKey: ['tenants'],
    queryFn: fetchTenants,
  })

  useEffect(() => {
    if (tenantsQuery.data?.defaultTenantId) {
      setSelectedTenantId((current) => current || tenantsQuery.data.defaultTenantId)
    }
  }, [tenantsQuery.data?.defaultTenantId])

  useEffect(() => {
    setSelectedGuid('')
  }, [selectedTenantId])

  useEffect(() => {
    window.localStorage.setItem('sap-monitor-preferences', JSON.stringify(preferences))
  }, [preferences])

  const value = useMemo(
    () => ({
      selectedTenantId,
      setSelectedTenantId,
      filters,
      setFilters,
      resetFilters: () => setFilters(defaultFilters),
      selectedGuid,
      setSelectedGuid,
      preferences,
      setPreferences,
      tenantsQuery,
    }),
    [selectedTenantId, filters, selectedGuid, preferences, tenantsQuery]
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState() {
  const context = useContext(AppStateContext)
  if (!context) {
    throw new Error('useAppState must be used within AppStateProvider')
  }

  return context
}
