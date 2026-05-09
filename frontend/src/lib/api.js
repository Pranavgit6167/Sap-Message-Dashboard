import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
})

export async function fetchTenants() {
  const response = await api.get('/tenants')
  return response.data
}

export async function fetchDashboard(params) {
  const response = await api.get('/logs', { params })
  return response.data
}

export async function fetchLogDetails({ tenantId, messageGuid }) {
  const response = await api.get(`/logs/${encodeURIComponent(messageGuid)}`, {
    params: { tenantId },
  })
  return response.data
}

export async function fetchPersistence(params) {
  const response = await api.get('/persistence', { params })
  return response.data
}

export async function triggerManualSync(tenantId) {
  const response = await api.post('/sync', { tenantId })
  return response.data
}
