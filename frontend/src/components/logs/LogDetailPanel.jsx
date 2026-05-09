import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Box, Paperclip, Tags, Workflow } from 'lucide-react'
import { fetchLogDetails } from '../../lib/api.js'
import { formatDateTime } from '../../lib/formatters.js'
import { useAppState } from '../../state/AppStateContext.jsx'
import JsonViewer from '../common/JsonViewer.jsx'
import Panel from '../common/Panel.jsx'

function Section({ icon: Icon, title, children }) {
  return (
    <div className="rounded-[22px] border border-slate-800 bg-slate-950/60 p-4">
      <div className="flex items-center gap-2">
        <span className="rounded-xl bg-cyan-400/10 p-2 text-cyan-300">
          <Icon size={15} />
        </span>
        <h3 className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-300">{title}</h3>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  )
}

export default function LogDetailPanel() {
  const { selectedTenantId, selectedGuid } = useAppState()

  const detailQuery = useQuery({
    queryKey: ['log-detail', selectedTenantId, selectedGuid],
    queryFn: () => fetchLogDetails({ tenantId: selectedTenantId, messageGuid: selectedGuid }),
    enabled: Boolean(selectedTenantId && selectedGuid),
  })

  const detail = detailQuery.data
  const log = detail?.log

  return (
    <Panel
      eyebrow="Drilldown"
      title="Message Detail Panel"
      description="Error information, attachments, adapter attributes, and custom headers normalized from SAP detail APIs."
      className="h-full"
    >
      {!selectedGuid ? (
        <div className="flex min-h-[320px] items-center justify-center rounded-[24px] border border-dashed border-slate-700 bg-slate-950/45 px-6 text-center text-sm text-slate-400">
          Select a message row to inspect normalized detail APIs and cached persistence fields.
        </div>
      ) : detailQuery.isLoading ? (
        <div className="flex min-h-[320px] items-center justify-center text-sm text-slate-400">Loading detail payload...</div>
      ) : detailQuery.error ? (
        <div className="rounded-[22px] border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
          {detailQuery.error.message}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Summary label="Message GUID" value={log?.messageGuid} />
            <Summary label="Status" value={log?.status} />
            <Summary label="Flow" value={log?.integrationFlow} />
            <Summary label="Window" value={`${formatDateTime(log?.startTime)} - ${formatDateTime(log?.endTime)}`} />
          </div>

          <Section icon={AlertTriangle} title="Error Information">
            {detail?.errorText ? (
              <div className="rounded-2xl border border-rose-400/15 bg-rose-400/6 px-4 py-3 text-sm leading-7 text-rose-100">
                {detail.errorText}
              </div>
            ) : (
              <div className="text-sm text-slate-400">No error text returned for this message.</div>
            )}
            <div className="mt-4">
              <JsonViewer value={detail?.errorInformation || {}} collapsed />
            </div>
          </Section>

          <Section icon={Workflow} title="Adapter Attributes">
            <JsonViewer value={detail?.adapterAttributes || {}} collapsed />
          </Section>

          <Section icon={Tags} title="Custom Header Properties">
            <JsonViewer value={detail?.customHeaderProperties || {}} collapsed />
          </Section>

          <Section icon={Paperclip} title="Attachments">
            {(detail?.attachments || []).length ? (
              <div className="space-y-3">
                {detail.attachments.map((attachment) => (
                  <div key={`${attachment.id}-${attachment.name}`} className="rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
                    <div className="text-sm font-semibold text-white">{attachment.name}</div>
                    <div className="mt-1 text-sm text-slate-400">{attachment.contentType || 'Unknown type'}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-400">No attachments returned.</div>
            )}
          </Section>

          <Section icon={Box} title="Raw Message Payload">
            <JsonViewer value={detail?.message || {}} />
          </Section>
        </div>
      )}
    </Panel>
  )
}

function Summary({ label, value }) {
  return (
    <div className="rounded-[20px] border border-slate-800 bg-slate-950/60 p-4">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-2 text-sm font-semibold text-white">{value || 'N/A'}</div>
    </div>
  )
}
