import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { formatDateTime, formatDuration, statusTone } from '../../lib/formatters.js'
import { useAppState } from '../../state/AppStateContext.jsx'

const ROW_HEIGHT = 74
const VIEWPORT_HEIGHT = 520
const BUFFER_ROWS = 5

export default function VirtualizedLogsTable({ logs = [], pagination, loading }) {
  const { filters, setFilters, selectedGuid, setSelectedGuid } = useAppState()
  const [scrollTop, setScrollTop] = useState(0)
  const columns = 'minmax(260px,2.2fr) minmax(110px,0.9fr) minmax(200px,1.4fr) minmax(190px,1.15fr) minmax(120px,0.8fr)'

  const totalRows = logs.length
  const visibleCount = Math.ceil(VIEWPORT_HEIGHT / ROW_HEIGHT)
  const startIndex = Math.max(Math.floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS, 0)
  const endIndex = Math.min(startIndex + visibleCount + BUFFER_ROWS * 2, totalRows)

  const visibleRows = useMemo(() => logs.slice(startIndex, endIndex), [endIndex, logs, startIndex])

  function changeSort(sortBy) {
    setFilters((current) => ({
      ...current,
      page: 1,
      sortBy,
      sortOrder: current.sortBy === sortBy && current.sortOrder === 'asc' ? 'desc' : 'asc',
    }))
  }

  return (
    <div className="overflow-hidden rounded-[26px] border border-slate-800 bg-slate-950/55">
      <div className="overflow-x-auto">
        <div className="min-w-[920px]">
          <div
            className="sticky top-0 z-10 grid border-b border-slate-800 bg-slate-950/95 px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400"
            style={{ gridTemplateColumns: columns }}
          >
            {[
              ['messageGuid', 'Message Guid'],
              ['status', 'Status'],
              ['integrationFlow', 'Integration Flow'],
              ['startTime', 'Start Time'],
              ['durationMs', 'Duration'],
            ].map(([key, label]) => (
              <button key={key} type="button" onClick={() => changeSort(key)} className="text-left">
                {label} {filters.sortBy === key ? (filters.sortOrder === 'asc' ? '^' : 'v') : ''}
              </button>
            ))}
          </div>

          <div
            className="overflow-auto"
            style={{ height: VIEWPORT_HEIGHT }}
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          >
            <div style={{ height: totalRows * ROW_HEIGHT, position: 'relative' }}>
              {visibleRows.map((log, index) => {
                const rowIndex = startIndex + index
                const top = rowIndex * ROW_HEIGHT
                const active = selectedGuid === log.messageGuid

                return (
                  <button
                    key={log.messageGuid}
                    type="button"
                    onClick={() => setSelectedGuid(log.messageGuid)}
                    className={`absolute left-0 grid w-full min-w-[920px] items-center border-b border-slate-900/80 px-4 text-left transition hover:bg-cyan-400/8 ${
                      active ? 'bg-cyan-400/12' : 'bg-transparent'
                    }`}
                    style={{ top, height: ROW_HEIGHT, gridTemplateColumns: columns }}
                  >
                    <div className="pr-4">
                      <div className="truncate text-sm font-semibold text-white">{log.messageGuid}</div>
                      <div className="mt-1 truncate text-xs text-slate-400">{log.errorMessage || 'Open detail panel'}</div>
                    </div>
                    <div>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusTone(log.status)}`}>
                        {log.status}
                      </span>
                    </div>
                    <div className="truncate pr-4 text-sm text-slate-300">{log.integrationFlow || 'N/A'}</div>
                    <div className="pr-4 text-sm text-slate-300">{formatDateTime(log.startTime)}</div>
                    <div className="text-sm text-slate-300">{formatDuration(log.durationMs)}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-800 px-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-slate-400">
          Showing {(pagination.page - 1) * pagination.limit + (logs.length ? 1 : 0)} to {(pagination.page - 1) * pagination.limit + logs.length} of {pagination.totalRecords}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filters.limit}
            onChange={(event) => setFilters((current) => ({ ...current, page: 1, limit: Number(event.target.value) }))}
            className="panel-input rounded-2xl px-3 py-2 text-sm"
          >
            {[25, 50, 100, 200].map((size) => (
              <option key={size} value={size}>{size} / page</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setFilters((current) => ({ ...current, page: Math.max(current.page - 1, 1) }))}
            disabled={pagination.page <= 1 || loading}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Prev
          </button>
          <button
            type="button"
            onClick={() => setFilters((current) => ({ ...current, page: Math.min(current.page + 1, pagination.totalPages) }))}
            disabled={pagination.page >= pagination.totalPages || loading}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200 disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
