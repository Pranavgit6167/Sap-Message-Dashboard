import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { io } from 'socket.io-client'
import { useAppState } from '../state/AppStateContext.jsx'

let socket

export function useRealtimeUpdates() {
  const queryClient = useQueryClient()
  const { selectedTenantId, selectedGuid } = useAppState()

  useEffect(() => {
    socket = socket || io('/', { transports: ['websocket', 'polling'] })

    function handleLogsChanged(payload) {
      if (payload?.tenantId && payload.tenantId === selectedTenantId) {
        queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        queryClient.invalidateQueries({ queryKey: ['persistence', selectedTenantId] })
        if (selectedGuid) {
          queryClient.invalidateQueries({ queryKey: ['log-detail', selectedTenantId, selectedGuid] })
        }
      }
    }

    function handleSyncStatus(payload) {
      if (payload?.tenantId && payload.tenantId === selectedTenantId) {
        queryClient.invalidateQueries({ queryKey: ['dashboard'] })
        queryClient.invalidateQueries({ queryKey: ['tenants'] })
        queryClient.invalidateQueries({ queryKey: ['persistence', selectedTenantId] })
      }
    }

    socket.on('logs:changed', handleLogsChanged)
    socket.on('sync:status', handleSyncStatus)

    return () => {
      socket.off('logs:changed', handleLogsChanged)
      socket.off('sync:status', handleSyncStatus)
    }
  }, [queryClient, selectedGuid, selectedTenantId])
}
