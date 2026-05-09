import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useRealtimeUpdates } from './hooks/useRealtimeUpdates.js'
import AppShell from './components/layout/AppShell.jsx'
import ErrorBoundary from './components/system/ErrorBoundary.jsx'

const OverviewPage = lazy(() => import('./pages/OverviewPage.jsx'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'))
const LogsExplorerPage = lazy(() => import('./pages/LogsExplorerPage.jsx'))
const FiltersPage = lazy(() => import('./pages/FiltersPage.jsx'))
const PersistencePage = lazy(() => import('./pages/PersistencePage.jsx'))
const TenantManagerPage = lazy(() => import('./pages/TenantManagerPage.jsx'))
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'))

function RouteFallback() {
  return (
    <div className="glass-panel flex min-h-[320px] items-center justify-center rounded-[28px] p-6 text-sm text-slate-300">
      Loading workspace...
    </div>
  )
}

function AppRoutes() {
  useRealtimeUpdates()

  return (
    <ErrorBoundary>
      <AppShell>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/logs" element={<LogsExplorerPage />} />
            <Route path="/filters" element={<FiltersPage />} />
            <Route path="/persistence" element={<PersistencePage />} />
            <Route path="/tenants" element={<TenantManagerPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Suspense>
      </AppShell>
    </ErrorBoundary>
  )
}

export default function App() {
  return <AppRoutes />
}
