import { AlertCircle, CalendarDays, ChevronDown, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useAppState } from '../../state/AppStateContext.jsx'

function InputWrapper({ children, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[14px] transition-all duration-200 ${className}`}
      style={{
        background: 'rgba(8, 13, 28, 0.85)',
        border: '1px solid rgba(51, 65, 85, 0.60)',
      }}
    >
      {children}
    </div>
  )
}

export default function FilterToolbar({ integrationFlows = [] }) {
  const { filters, setFilters, resetFilters } = useAppState()
  const dateFromRef = useRef(null)
  const dateToRef = useRef(null)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const hasActiveFilters =
    filters.search ||
    filters.status !== 'ALL' ||
    filters.integrationFlow ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.errorOnly

  function update(patch) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }))
  }

  return (
    <div className="space-y-3">
      {/* ─── Primary Row ─────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            id="filter-search"
            type="text"
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search GUID, flow name, or error text…"
            className="w-full rounded-[14px] py-2.5 pl-10 pr-4 text-sm text-slate-200 outline-none"
            style={{
              background: 'rgba(8, 13, 28, 0.85)',
              border: `1px solid ${filters.search ? 'rgba(34,211,238,0.45)' : 'rgba(51,65,85,0.60)'}`,
              boxShadow: filters.search ? '0 0 0 3px rgba(34,211,238,0.07)' : 'none',
              transition: 'border-color 0.18s, box-shadow 0.18s',
            }}
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => update({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-500 transition-colors hover:text-slate-300"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Status Dropdown */}
        <div className="relative">
          <select
            id="filter-status"
            value={filters.status}
            onChange={(event) => update({ status: event.target.value })}
            className="h-10 appearance-none rounded-[14px] py-2.5 pl-3.5 pr-8 text-sm text-slate-200 outline-none"
            style={{
              background: 'rgba(8, 13, 28, 0.85)',
              border: `1px solid ${filters.status !== 'ALL' ? 'rgba(34,211,238,0.40)' : 'rgba(51,65,85,0.60)'}`,
              minWidth: '150px',
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">✓ Completed</option>
            <option value="FAILED">✕ Failed</option>
            <option value="RUNNING">⟳ Running</option>
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>

        {/* Flow Dropdown */}
        <div className="relative">
          <select
            id="filter-flow"
            value={filters.integrationFlow}
            onChange={(event) => update({ integrationFlow: event.target.value })}
            className="h-10 appearance-none rounded-[14px] py-2.5 pl-3.5 pr-8 text-sm text-slate-200 outline-none"
            style={{
              background: 'rgba(8, 13, 28, 0.85)',
              border: `1px solid ${filters.integrationFlow ? 'rgba(34,211,238,0.40)' : 'rgba(51,65,85,0.60)'}`,
              minWidth: '180px',
              maxWidth: '240px',
            }}
          >
            <option value="">All Integration Flows</option>
            {integrationFlows.map((flow) => (
              <option key={flow} value={flow}>
                {flow}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>

        {/* Toggle advanced */}
        <button
          type="button"
          id="toggle-advanced-filters"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex h-10 flex-shrink-0 items-center gap-2 rounded-[14px] px-3.5 text-sm font-medium text-slate-300 transition-all"
          style={{
            background: showAdvanced ? 'rgba(34,211,238,0.10)' : 'rgba(15,23,42,0.70)',
            border: `1px solid ${showAdvanced ? 'rgba(34,211,238,0.30)' : 'rgba(51,65,85,0.55)'}`,
            color: showAdvanced ? '#22d3ee' : undefined,
          }}
        >
          <SlidersHorizontal size={14} />
          <span className="hidden md:inline">Date & More</span>
        </button>

        {/* Error only toggle */}
        <label
          htmlFor="filter-error-only"
          className="flex h-10 flex-shrink-0 cursor-pointer items-center gap-2.5 rounded-[14px] px-3.5 text-sm transition-all"
          style={{
            background: filters.errorOnly ? 'rgba(244,63,94,0.10)' : 'rgba(15,23,42,0.70)',
            border: `1px solid ${filters.errorOnly ? 'rgba(244,63,94,0.35)' : 'rgba(51,65,85,0.55)'}`,
            color: filters.errorOnly ? '#fda4af' : '#94a3b8',
          }}
        >
          <AlertCircle size={14} className={filters.errorOnly ? 'text-rose-400' : 'text-slate-500'} />
          <span className="font-medium">Errors only</span>
          <input
            type="checkbox"
            id="filter-error-only"
            checked={filters.errorOnly}
            onChange={(event) => update({ errorOnly: event.target.checked })}
            className="h-3.5 w-3.5 accent-rose-400"
          />
        </label>

        {/* Reset */}
        {hasActiveFilters && (
          <button
            type="button"
            id="reset-filters-btn"
            onClick={resetFilters}
            className="flex h-10 flex-shrink-0 items-center gap-2 rounded-[14px] px-3.5 text-sm font-medium text-slate-300 transition-all hover:text-white"
            style={{
              background: 'rgba(15,23,42,0.70)',
              border: '1px solid rgba(51,65,85,0.55)',
            }}
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
      </div>

      {/* ─── Advanced Row (Date Range) ─────────────────────── */}
      {showAdvanced && (
        <div
          className="flex flex-col gap-3 rounded-[16px] p-4 sm:flex-row sm:items-center animate-fade-in"
          style={{
            background: 'rgba(5, 10, 22, 0.70)',
            border: '1px solid rgba(51, 65, 85, 0.35)',
          }}
        >
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-600">
            <CalendarDays size={12} />
            Date Range
          </div>

          {/* From date */}
          <div
            className="flex flex-1 items-center gap-3 rounded-[12px] px-3.5 py-2.5"
            style={{
              background: 'rgba(8, 13, 28, 0.85)',
              border: `1px solid ${filters.dateFrom ? 'rgba(34,211,238,0.35)' : 'rgba(51,65,85,0.55)'}`,
            }}
          >
            <div className="flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.20em] text-slate-600">
                From
              </div>
              <input
                ref={dateFromRef}
                type="date"
                id="filter-date-from"
                value={filters.dateFrom}
                onChange={(event) => update({ dateFrom: event.target.value })}
                className="mt-1 w-full bg-transparent text-sm text-slate-200 outline-none [color-scheme:dark]"
              />
            </div>
            <button
              type="button"
              onClick={() => dateFromRef.current?.showPicker?.()}
              className="rounded-[8px] border px-2 py-1 text-[11px] font-medium text-slate-400 transition-all hover:border-cyan-400/40 hover:text-slate-200"
              style={{ borderColor: 'rgba(51,65,85,0.60)' }}
            >
              Pick
            </button>
          </div>

          <span className="hidden text-slate-700 sm:block">→</span>

          {/* To date */}
          <div
            className="flex flex-1 items-center gap-3 rounded-[12px] px-3.5 py-2.5"
            style={{
              background: 'rgba(8, 13, 28, 0.85)',
              border: `1px solid ${filters.dateTo ? 'rgba(34,211,238,0.35)' : 'rgba(51,65,85,0.55)'}`,
            }}
          >
            <div className="flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.20em] text-slate-600">
                To
              </div>
              <input
                ref={dateToRef}
                type="date"
                id="filter-date-to"
                value={filters.dateTo}
                onChange={(event) => update({ dateTo: event.target.value })}
                className="mt-1 w-full bg-transparent text-sm text-slate-200 outline-none [color-scheme:dark]"
              />
            </div>
            <button
              type="button"
              onClick={() => dateToRef.current?.showPicker?.()}
              className="rounded-[8px] border px-2 py-1 text-[11px] font-medium text-slate-400 transition-all hover:border-cyan-400/40 hover:text-slate-200"
              style={{ borderColor: 'rgba(51,65,85,0.60)' }}
            >
              Pick
            </button>
          </div>

          {/* Clear dates */}
          {(filters.dateFrom || filters.dateTo) && (
            <button
              type="button"
              onClick={() => update({ dateFrom: '', dateTo: '' })}
              className="flex items-center gap-1.5 rounded-[12px] px-3 py-2.5 text-sm text-slate-500 transition-all hover:text-rose-400"
            >
              <X size={13} />
              Clear
            </button>
          )}
        </div>
      )}

      {/* ─── Active Filter Chips ──────────────────────────────── */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-600">
            Active:
          </span>
          {filters.status !== 'ALL' && (
            <FilterChip
              label={`Status: ${filters.status}`}
              onRemove={() => update({ status: 'ALL' })}
              color="cyan"
            />
          )}
          {filters.integrationFlow && (
            <FilterChip
              label={`Flow: ${filters.integrationFlow}`}
              onRemove={() => update({ integrationFlow: '' })}
              color="violet"
            />
          )}
          {filters.dateFrom && (
            <FilterChip
              label={`From: ${filters.dateFrom}`}
              onRemove={() => update({ dateFrom: '' })}
              color="amber"
            />
          )}
          {filters.dateTo && (
            <FilterChip
              label={`To: ${filters.dateTo}`}
              onRemove={() => update({ dateTo: '' })}
              color="amber"
            />
          )}
          {filters.errorOnly && (
            <FilterChip
              label="Errors Only"
              onRemove={() => update({ errorOnly: false })}
              color="rose"
            />
          )}
          {filters.search && (
            <FilterChip
              label={`"${filters.search}"`}
              onRemove={() => update({ search: '' })}
              color="slate"
            />
          )}
        </div>
      )}
    </div>
  )
}

function FilterChip({ label, onRemove, color = 'cyan' }) {
  const colorMap = {
    cyan: { bg: 'rgba(34,211,238,0.10)', border: 'rgba(34,211,238,0.25)', text: '#67e8f9' },
    violet: { bg: 'rgba(139,92,246,0.10)', border: 'rgba(139,92,246,0.25)', text: '#c4b5fd' },
    amber: { bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.25)', text: '#fcd34d' },
    rose: { bg: 'rgba(244,63,94,0.10)', border: 'rgba(244,63,94,0.25)', text: '#fda4af' },
    slate: { bg: 'rgba(71,85,105,0.20)', border: 'rgba(71,85,105,0.40)', text: '#94a3b8' },
  }
  const c = colorMap[color] || colorMap.cyan

  return (
    <div
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
    >
      <span className="max-w-[140px] truncate">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className="ml-0.5 rounded-full transition-opacity hover:opacity-75"
      >
        <X size={10} />
      </button>
    </div>
  )
}
