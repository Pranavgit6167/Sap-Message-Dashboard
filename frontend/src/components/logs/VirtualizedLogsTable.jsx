import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { formatDateTime, formatDuration, statusTone } from '../../lib/formatters.js'
import { useAppState } from '../../state/AppStateContext.jsx'

const ROW_HEIGHT = 72
const VIEWPORT_HEIGHT = 500
const BUFFER_ROWS = 5

const COLUMNS = 'minmax(240px,2fr) minmax(110px,0.85fr) minmax(200px,1.4fr) minmax(190px,1.1fr) minmax(110px,0.75fr)'

function SortIcon({ field, currentSortBy, currentSortOrder }) {
  if (currentSortBy !== field) return <ArrowUpDown size={12} className="text-slate-700 group-hover:text-slate-500" />
  if (currentSortOrder === 'asc') return <ArrowUp size={12} className="text-cyan-400" />
  return <ArrowDown size={12} className="text-cyan-400" />
}

export default function VirtualizedLogsTable({ logs = [], pagination, loading }) {
  const { filters, setFilters, selectedGuid, setSelectedGuid } = useAppState()
  const [scrollTop, setScrollTop] = useState(0)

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

  const columnHeaders = [
    { key: 'messageGuid', label: 'Message GUID' },
    { key: 'status', label: 'Status' },
    { key: 'integrationFlow', label: 'Integration Flow' },
    { key: 'startTime', label: 'Start Time' },
    { key: 'durationMs', label: 'Duration' },
  ]

  return (
    <div
      className="overflow-hidden rounded-[22px]"
      style={{
        background: 'rgba(5, 10, 22, 0.60)',
        border: '1px solid rgba(51, 65, 85, 0.32)',
      }}
    >
      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          {/* ─── Sticky Header ─────────────────────────────── */}
          <div
            className="sticky top-0 z-10 grid border-b px-4"
            style={{
              gridTemplateColumns: COLUMNS,
              background: 'rgba(4, 8, 18, 0.97)',
              borderColor: 'rgba(51, 65, 85, 0.35)',
              backdropFilter: 'blur(12px)',
              height: '44px',
              alignItems: 'center',
            }}
          >
            {columnHeaders.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => changeSort(key)}
                className="group flex items-center gap-1.5 text-left text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500 transition-colors hover:text-slate-300"
              >
                {label}
                <SortIcon
                  field={key}
                  currentSortBy={filters.sortBy}
                  currentSortOrder={filters.sortOrder}
                />
              </button>
            ))}
          </div>

          {/* ─── Virtual Scroll Body ──────────────────────── */}
          <div
            className="overflow-auto"
            style={{ height: VIEWPORT_HEIGHT }}
            onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          >
            {loading && logs.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3">
                <Loader2 size={22} className="animate-spin text-cyan-400" />
                <p className="text-sm text-slate-500">Loading messages…</p>
              </div>
            ) : logs.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{
                    background: 'rgba(34,211,238,0.07)',
                    border: '1px solid rgba(34,211,238,0.12)',
                  }}
                >
                  <ArrowUpDown size={18} className="text-slate-600" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-slate-400">No messages found</p>
                  <p className="mt-1 text-xs text-slate-600">Try adjusting filters or syncing new data</p>
                </div>
              </div>
            ) : (
              <div style={{ height: totalRows * ROW_HEIGHT, position: 'relative' }}>
                {visibleRows.map((log, index) => {
                  const rowIndex = startIndex + index
                  const top = rowIndex * ROW_HEIGHT
                  const active = selectedGuid === log.messageGuid
                  const isEven = rowIndex % 2 === 0

                  return (
                    <button
                      key={log.messageGuid}
                      type="button"
                      onClick={() => setSelectedGuid(log.messageGuid)}
                      className="absolute left-0 grid w-full min-w-[860px] items-center border-b px-4 text-left transition-all duration-150"
                      style={{
                        top,
                        height: ROW_HEIGHT,
                        gridTemplateColumns: COLUMNS,
                        borderColor: 'rgba(30, 41, 59, 0.50)',
                        background: active
                          ? 'linear-gradient(135deg, rgba(34,211,238,0.10), rgba(14,165,233,0.06))'
                          : isEven
                            ? 'rgba(10, 16, 32, 0.30)'
                            : 'transparent',
                        borderLeft: active ? '3px solid rgba(34,211,238,0.60)' : '3px solid transparent',
                        boxShadow: active ? 'inset 0 0 0 1px rgba(34,211,238,0.12)' : 'none',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = 'rgba(34,211,238,0.05)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.background = isEven
                            ? 'rgba(10, 16, 32, 0.30)'
                            : 'transparent'
                        }
                      }}
                    >
                      {/* GUID + error hint */}
                      <div className="min-w-0 pr-4">
                        <div
                          className="truncate text-[13px] font-semibold text-white"
                          style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
                        >
                          {log.messageGuid}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-slate-500">
                          {log.errorMessage
                            ? <span className="text-rose-400/80">{log.errorMessage}</span>
                            : <span className="text-slate-600">Click to inspect detail APIs</span>
                          }
                        </div>
                      </div>

                      {/* Status badge */}
                      <div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone(log.status)}`}
                        >
                          {log.status === 'COMPLETED' && <span className="mr-1 text-[8px]">✓</span>}
                          {log.status === 'FAILED' && <span className="mr-1 text-[8px]">✕</span>}
                          {log.status === 'RUNNING' && <span className="mr-1 text-[8px]">⟳</span>}
                          {log.status}
                        </span>
                      </div>

                      {/* Flow */}
                      <div className="min-w-0 pr-4">
                        <div className="truncate text-[12px] text-slate-300">
                          {log.integrationFlow || (
                            <span className="text-slate-600 italic">—</span>
                          )}
                        </div>
                      </div>

                      {/* Time */}
                      <div className="pr-4 text-[12px] text-slate-400">
                        {formatDateTime(log.startTime)}
                      </div>

                      {/* Duration */}
                      <div className="text-[12px] text-slate-400">
                        {formatDuration(log.durationMs)}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── Pagination Footer ────────────────────────────── */}
      <div
        className="flex flex-col gap-3 border-t px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: 'rgba(51, 65, 85, 0.32)', background: 'rgba(4, 8, 18, 0.60)' }}
      >
        <div className="text-[12px] text-slate-500">
          Showing{' '}
          <span className="font-semibold text-slate-300">
            {(pagination.page - 1) * pagination.limit + (logs.length ? 1 : 0)}
          </span>{' '}
          –{' '}
          <span className="font-semibold text-slate-300">
            {(pagination.page - 1) * pagination.limit + logs.length}
          </span>{' '}
          of{' '}
          <span className="font-semibold text-white">{pagination.totalRecords}</span>{' '}
          records
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            id="page-size-select"
            value={filters.limit}
            onChange={(event) =>
              setFilters((current) => ({ ...current, page: 1, limit: Number(event.target.value) }))
            }
            className="h-8 rounded-[10px] px-3 text-[12px] text-slate-300 outline-none"
            style={{
              background: 'rgba(8, 13, 28, 0.90)',
              border: '1px solid rgba(51, 65, 85, 0.55)',
              appearance: 'none',
            }}
          >
            {[25, 50, 100, 200].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              id="prev-page-btn"
              onClick={() =>
                setFilters((current) => ({ ...current, page: Math.max(current.page - 1, 1) }))
              }
              disabled={pagination.page <= 1 || loading}
              className="flex h-8 w-8 items-center justify-center rounded-[10px] text-slate-400 transition-all hover:bg-slate-800/60 hover:text-white disabled:opacity-30"
            >
              <ChevronLeft size={15} />
            </button>

            <div
              className="flex h-8 min-w-[80px] items-center justify-center rounded-[10px] text-[12px] font-medium text-slate-300"
              style={{
                background: 'rgba(8, 13, 28, 0.90)',
                border: '1px solid rgba(51, 65, 85, 0.40)',
              }}
            >
              {pagination.page} / {pagination.totalPages || 1}
            </div>

            <button
              type="button"
              id="next-page-btn"
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: Math.min(current.page + 1, pagination.totalPages),
                }))
              }
              disabled={pagination.page >= pagination.totalPages || loading}
              className="flex h-8 w-8 items-center justify-center rounded-[10px] text-slate-400 transition-all hover:bg-slate-800/60 hover:text-white disabled:opacity-30"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
