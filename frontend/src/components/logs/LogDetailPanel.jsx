import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Hash,
  Info,
  Layers,
  Paperclip,
  Tags,
  Workflow,
} from 'lucide-react'
import { useState } from 'react'
import { fetchLogDetails } from '../../lib/api.js'
import { formatDateTime, statusTone } from '../../lib/formatters.js'
import { useAppState } from '../../state/AppStateContext.jsx'
import JsonViewer from '../common/JsonViewer.jsx'
import Panel from '../common/Panel.jsx'

// ─── Helpers ─────────────────────────────────────────────────────

function isEmpty(value) {
  if (value === null || value === undefined) return true
  if (typeof value === 'object') {
    if (Array.isArray(value)) return value.length === 0
    return Object.keys(value).length === 0
  }
  if (typeof value === 'string') return value.trim() === ''
  return false
}

// ─── Empty State Components ───────────────────────────────────────

function EmptySuccess({ message }) {
  return (
    <div
      className="flex items-start gap-3 rounded-[16px] px-4 py-3.5"
      style={{
        background: 'rgba(16,185,129,0.07)',
        border: '1px dashed rgba(16,185,129,0.25)',
      }}
    >
      <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0 text-emerald-400" />
      <p className="text-sm leading-relaxed text-emerald-300">{message}</p>
    </div>
  )
}

function EmptyNeutral({ message }) {
  return (
    <div
      className="flex items-start gap-3 rounded-[16px] px-4 py-3.5"
      style={{
        background: 'rgba(15,23,42,0.60)',
        border: '1px dashed rgba(71,85,105,0.40)',
      }}
    >
      <Info size={15} className="mt-0.5 flex-shrink-0 text-slate-500" />
      <p className="text-sm leading-relaxed text-slate-500">{message}</p>
    </div>
  )
}

// ─── Section Component ────────────────────────────────────────────

function Section({ icon: Icon, title, children, defaultOpen = true, accent = 'cyan', badge = null }) {
  const [open, setOpen] = useState(defaultOpen)

  const accentMap = {
    cyan: { bg: 'rgba(34,211,238,0.10)', color: '#22d3ee', border: 'rgba(34,211,238,0.20)' },
    rose: { bg: 'rgba(244,63,94,0.10)', color: '#f43f5e', border: 'rgba(244,63,94,0.20)' },
    amber: { bg: 'rgba(245,158,11,0.10)', color: '#f59e0b', border: 'rgba(245,158,11,0.20)' },
    violet: { bg: 'rgba(139,92,246,0.10)', color: '#8b5cf6', border: 'rgba(139,92,246,0.20)' },
    slate: { bg: 'rgba(71,85,105,0.15)', color: '#94a3b8', border: 'rgba(71,85,105,0.30)' },
  }
  const ac = accentMap[accent] || accentMap.cyan

  return (
    <div
      className="overflow-hidden rounded-[20px]"
      style={{
        background: 'rgba(8,13,28,0.75)',
        border: '1px solid rgba(51,65,85,0.35)',
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-900/40"
      >
        <span
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[10px]"
          style={{ background: ac.bg, border: `1px solid ${ac.border}`, color: ac.color }}
        >
          <Icon size={13} />
        </span>
        <h3 className="flex-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-300">
          {title}
        </h3>
        {badge !== null && (
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: ac.bg, color: ac.color, border: `1px solid ${ac.border}` }}
          >
            {badge}
          </span>
        )}
        {open
          ? <ChevronDown size={14} className="flex-shrink-0 text-slate-600" />
          : <ChevronRight size={14} className="flex-shrink-0 text-slate-600" />
        }
      </button>

      {open && (
        <div className="border-t px-4 pb-4 pt-3.5" style={{ borderColor: 'rgba(51,65,85,0.30)' }}>
          {children}
        </div>
      )}
    </div>
  )
}

// ─── Summary Fields ───────────────────────────────────────────────

function SummaryField({ label, value, mono = false, wide = false }) {
  return (
    <div
      className={`rounded-[16px] p-3.5 ${wide ? 'col-span-2' : ''}`}
      style={{
        background: 'rgba(8,13,28,0.80)',
        border: '1px solid rgba(51,65,85,0.30)',
      }}
    >
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-600">
        {label}
      </div>
      <div
        className={`mt-1.5 text-[13px] font-semibold leading-relaxed text-white ${
          mono ? 'font-mono break-all' : 'break-words'
        }`}
        style={mono ? { fontFamily: "'JetBrains Mono', ui-monospace, monospace" } : {}}
      >
        {value || 'N/A'}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────

export default function LogDetailPanel() {
  const { selectedTenantId, selectedGuid } = useAppState()

  const detailQuery = useQuery({
    queryKey: ['log-detail', selectedTenantId, selectedGuid],
    queryFn: () => fetchLogDetails({ tenantId: selectedTenantId, messageGuid: selectedGuid }),
    enabled: Boolean(selectedTenantId && selectedGuid),
  })

  const detail = detailQuery.data
  const log = detail?.log

  const hasErrorInfo = !isEmpty(detail?.errorInformation)
  const hasAdapterAttrs = !isEmpty(detail?.adapterAttributes)
  const hasCustomHeaders = !isEmpty(detail?.customHeaderProperties)
  const hasAttachments = (detail?.attachments || []).length > 0
  const hasErrorText = !isEmpty(detail?.errorText)
  const isFailed = log?.status === 'FAILED'

  return (
    <Panel
      eyebrow="Drilldown"
      title="Message Detail"
      description="SAP MPL detail APIs: error info, adapter attributes, custom headers."
      className="h-full"
    >
      {/* ─── No selection ─────────────────────────────── */}
      {!selectedGuid ? (
        <div
          className="flex min-h-[340px] flex-col items-center justify-center gap-4 rounded-[20px] text-center"
          style={{
            background: 'rgba(8,13,28,0.55)',
            border: '1px dashed rgba(51,65,85,0.35)',
          }}
        >
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{
              background: 'rgba(34,211,238,0.08)',
              border: '1px solid rgba(34,211,238,0.15)',
            }}
          >
            <Layers size={22} className="text-cyan-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-300">Select a message</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Click any row in the logs table to inspect<br />normalized SAP detail APIs.
            </p>
          </div>
        </div>
      ) : detailQuery.isLoading ? (
        /* ─── Loading ─────────────────────────────────── */
        <div className="flex min-h-[340px] flex-col items-center justify-center gap-3">
          <div
            className="h-8 w-8 animate-spin rounded-full"
            style={{ border: '2px solid rgba(34,211,238,0.15)', borderTopColor: '#22d3ee' }}
          />
          <p className="text-sm text-slate-500">Loading detail payload…</p>
        </div>
      ) : detailQuery.error ? (
        /* ─── Error ───────────────────────────────────── */
        <div
          className="flex items-start gap-3 rounded-[18px] px-4 py-4"
          style={{
            background: 'rgba(244,63,94,0.08)',
            border: '1px solid rgba(244,63,94,0.22)',
          }}
        >
          <AlertTriangle size={16} className="mt-0.5 flex-shrink-0 text-rose-400" />
          <div>
            <p className="text-sm font-semibold text-rose-300">Failed to load details</p>
            <p className="mt-1 text-xs text-rose-400/70">{detailQuery.error.message}</p>
          </div>
        </div>
      ) : (
        /* ─── Detail Content ──────────────────────────── */
        <div className="space-y-3 animate-fade-in">
          {/* Summary grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <SummaryField label="Message GUID" value={log?.messageGuid} mono wide />
            <SummaryField
              label="Status"
              value={
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusTone(log?.status)}`}>
                  {log?.status || 'N/A'}
                </span>
              }
            />
            <SummaryField label="Integration Flow" value={log?.integrationFlow} />
            <SummaryField
              label="Start Time"
              value={
                <span className="flex items-center gap-1.5">
                  <Clock size={11} className="text-slate-500" />
                  {formatDateTime(log?.startTime)}
                </span>
              }
            />
            <SummaryField
              label="End Time"
              value={
                <span className="flex items-center gap-1.5">
                  <Clock size={11} className="text-slate-500" />
                  {formatDateTime(log?.endTime)}
                </span>
              }
            />
          </div>

          {/* Error Information */}
          <Section
            icon={AlertTriangle}
            title="Error Information"
            accent={isFailed ? 'rose' : 'cyan'}
            defaultOpen={isFailed}
            badge={isFailed ? 'Error' : null}
          >
            {hasErrorText ? (
              <div
                className="mb-3 rounded-[14px] px-4 py-3.5"
                style={{
                  background: 'rgba(244,63,94,0.07)',
                  border: '1px solid rgba(244,63,94,0.18)',
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={12} className="text-rose-400" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rose-400">
                    Error Message
                  </span>
                </div>
                <p className="text-sm leading-[1.7] text-rose-200">{detail.errorText}</p>
              </div>
            ) : !isFailed ? (
              <EmptySuccess message="No runtime errors captured for this message. Execution completed without recorded exceptions." />
            ) : null}

            {hasErrorInfo ? (
              <div className="mt-3">
                <JsonViewer value={detail.errorInformation} label="Error Detail" collapsed />
              </div>
            ) : !hasErrorText && isFailed ? (
              <EmptyNeutral message="No structured error data returned by the SAP Error Information API for this message." />
            ) : !hasErrorText ? null : (
              <div className="mt-3">
                <EmptyNeutral message="No structured error object available from SAP." />
              </div>
            )}
          </Section>

          {/* Adapter Attributes */}
          <Section
            icon={Workflow}
            title="Adapter Attributes"
            accent="violet"
            defaultOpen={hasAdapterAttrs}
            badge={hasAdapterAttrs ? Object.keys(detail.adapterAttributes).length : null}
          >
            {hasAdapterAttrs ? (
              <JsonViewer value={detail.adapterAttributes} label="Adapter Metadata" collapsed />
            ) : (
              <EmptyNeutral message="No adapter metadata available. This iFlow may not generate adapter attributes, or none were captured during this execution." />
            )}
          </Section>

          {/* Custom Header Properties */}
          <Section
            icon={Tags}
            title="Custom Header Properties"
            accent="amber"
            defaultOpen={hasCustomHeaders}
            badge={hasCustomHeaders ? Object.keys(detail.customHeaderProperties).length : null}
          >
            {hasCustomHeaders ? (
              <JsonViewer value={detail.customHeaderProperties} label="Custom Headers" collapsed />
            ) : (
              <EmptyNeutral message="No custom headers were generated by this message processing flow." />
            )}
          </Section>

          {/* Attachments — only show if present */}
          {hasAttachments && (
            <Section
              icon={Paperclip}
              title="Attachments"
              accent="cyan"
              defaultOpen
              badge={detail.attachments.length}
            >
              <div className="space-y-2">
                {detail.attachments.map((attachment) => (
                  <div
                    key={`${attachment.id}-${attachment.name}`}
                    className="flex items-start gap-3 rounded-[14px] p-3.5"
                    style={{
                      background: 'rgba(34,211,238,0.05)',
                      border: '1px solid rgba(34,211,238,0.12)',
                    }}
                  >
                    <Paperclip size={14} className="mt-0.5 flex-shrink-0 text-cyan-400" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white">{attachment.name}</div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {attachment.contentType || 'Unknown type'}
                        {attachment.size ? ` · ${attachment.size}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Raw Message Payload */}
          <Section icon={Box} title="Raw Message Payload" accent="slate" defaultOpen={false}>
            {isEmpty(detail?.message) ? (
              <EmptyNeutral message="No raw message payload available from the SAP API." />
            ) : (
              <JsonViewer value={detail.message} label="Message Body" />
            )}
          </Section>
        </div>
      )}
    </Panel>
  )
}
