import { CalendarDays, Search, X } from 'lucide-react'
import { useRef } from 'react'
import { useAppState } from '../../state/AppStateContext.jsx'

export default function FilterToolbar({ integrationFlows = [] }) {
  const { filters, setFilters, resetFilters } = useAppState()
  const dateFromRef = useRef(null)
  const dateToRef = useRef(null)

  function update(patch) {
    setFilters((current) => ({ ...current, ...patch, page: 1 }))
  }

  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-12">
      <label className="relative xl:col-span-2">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(event) => update({ search: event.target.value })}
          placeholder="Search message GUID, flow, or error"
          className="panel-input w-full rounded-2xl py-3 pl-11 pr-4 text-sm outline-none transition focus:border-cyan-400/60"
        />
      </label>

      <select
        value={filters.status}
        onChange={(event) => update({ status: event.target.value })}
        className="panel-input rounded-2xl px-4 py-3 text-sm outline-none transition focus:border-cyan-400/60 xl:col-span-2"
      >
        <option value="ALL">All statuses</option>
        <option value="COMPLETED">Completed</option>
        <option value="FAILED">Failed</option>
        <option value="RUNNING">Running</option>
      </select>

      <select
        value={filters.integrationFlow}
        onChange={(event) => update({ integrationFlow: event.target.value })}
        className="panel-input rounded-2xl px-4 py-3 text-sm outline-none transition focus:border-cyan-400/60 xl:col-span-2"
      >
        <option value="">All integration flows</option>
        {integrationFlows.map((flow) => (
          <option key={flow} value={flow}>{flow}</option>
        ))}
      </select>

      <label className="panel-input flex items-center gap-3 rounded-2xl px-4 py-3 xl:col-span-2">
        <CalendarDays size={16} className="shrink-0 text-slate-400" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">From date</div>
          <input
            ref={dateFromRef}
            type="date"
            value={filters.dateFrom}
            onChange={(event) => update({ dateFrom: event.target.value })}
            className="mt-1 w-full bg-transparent text-sm text-slate-200 outline-none [color-scheme:dark]"
          />
        </div>
        <button
          type="button"
          onClick={() => dateFromRef.current?.showPicker?.()}
          className="rounded-xl border border-slate-700 px-2 py-1 text-xs text-slate-300 transition hover:border-cyan-400/40"
        >
          Pick
        </button>
      </label>

      <label className="panel-input flex items-center gap-3 rounded-2xl px-4 py-3 xl:col-span-2">
        <CalendarDays size={16} className="shrink-0 text-slate-400" />
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">To date</div>
          <input
            ref={dateToRef}
            type="date"
            value={filters.dateTo}
            onChange={(event) => update({ dateTo: event.target.value })}
            className="mt-1 w-full bg-transparent text-sm text-slate-200 outline-none [color-scheme:dark]"
          />
        </div>
        <button
          type="button"
          onClick={() => dateToRef.current?.showPicker?.()}
          className="rounded-xl border border-slate-700 px-2 py-1 text-xs text-slate-300 transition hover:border-cyan-400/40"
        >
          Pick
        </button>
      </label>

      <label className="panel-input flex items-center justify-between rounded-2xl px-4 py-3 text-sm xl:col-span-1">
        <span className="text-slate-300">Error only</span>
        <input
          type="checkbox"
          checked={filters.errorOnly}
          onChange={(event) => update({ errorOnly: event.target.checked })}
          className="h-4 w-4 accent-cyan-400"
        />
      </label>

      <button
        type="button"
        onClick={resetFilters}
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 xl:col-span-1"
      >
        <X size={16} />
        Reset Filters
      </button>
    </div>
  )
}
