import { Activity, CheckCircle2, CircleX, LoaderCircle, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'
import StatCard from '../common/StatCard.jsx'
import Panel from '../common/Panel.jsx'
import { formatDateTime, formatRelativeTime } from '../../lib/formatters.js'

export default function OverviewHero({ dashboard }) {
  const total = dashboard?.total || 0
  const success = dashboard?.success || 0
  const failed = dashboard?.failed || 0
  const running = dashboard?.running || 0
  const failedRate = total > 0 ? ((failed / total) * 100).toFixed(1) : 0

  return (
    <div className="space-y-5">
      <Panel
        eyebrow="Tenant Health"
        title="Production observability for SAP Integration Suite"
        description="Fast incident triage, drilldown-ready details, and realtime visibility into message flows, failures, and execution behavior."
      >
        <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
          {/* Stat cards */}
          <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
            <StatCard
              title="Total Logs"
              value={total.toLocaleString()}
              caption="All processed messages"
              icon={Activity}
              tone="cyan"
            />
            <StatCard
              title="Successful"
              value={success.toLocaleString()}
              caption={total > 0 ? `${((success / total) * 100).toFixed(1)}% success rate` : ''}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="Failed"
              value={failed.toLocaleString()}
              caption={total > 0 ? `${failedRate}% failure rate` : ''}
              icon={CircleX}
              tone="rose"
            />
            <StatCard
              title="Running"
              value={running.toLocaleString()}
              caption="In-flight messages"
              icon={LoaderCircle}
              tone="amber"
            />
          </div>

          {/* Live Snapshot */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="chart-card rounded-[22px] p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={14} className="text-cyan-400" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                Live Snapshot
              </p>
              <div
                className="ml-auto h-2 w-2 rounded-full"
                style={{
                  background: '#22d3ee',
                  boxShadow: '0 0 8px rgba(34,211,238,0.8)',
                  animation: 'pulseGlow 2.5s ease-in-out infinite',
                }}
              />
            </div>

            <div className="space-y-4">
              <div
                className="rounded-[16px] p-3.5"
                style={{
                  background: 'rgba(5, 10, 22, 0.70)',
                  border: '1px solid rgba(51, 65, 85, 0.35)',
                }}
              >
                <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-600">
                  Latest Message
                </div>
                <div
                  className="mt-1.5 break-all text-[12px] font-semibold leading-relaxed text-white"
                  style={{ fontFamily: "'JetBrains Mono', ui-monospace, monospace" }}
                >
                  {dashboard?.latestMessage?.messageGuid || (
                    <span className="text-slate-600 italic font-normal">No messages available</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="rounded-[14px] p-3"
                  style={{
                    background: 'rgba(5, 10, 22, 0.70)',
                    border: '1px solid rgba(51, 65, 85, 0.35)',
                  }}
                >
                  <div className="text-[10px] uppercase tracking-[0.20em] text-slate-600">
                    Last Sync
                  </div>
                  <div className="mt-1 text-[12px] font-semibold text-white">
                    {formatRelativeTime(dashboard?.sync?.lastSuccessAt)}
                  </div>
                </div>
                <div
                  className="rounded-[14px] p-3"
                  style={{
                    background: failed > 0 ? 'rgba(244,63,94,0.07)' : 'rgba(5, 10, 22, 0.70)',
                    border: failed > 0
                      ? '1px solid rgba(244,63,94,0.20)'
                      : '1px solid rgba(51, 65, 85, 0.35)',
                  }}
                >
                  <div className="text-[10px] uppercase tracking-[0.20em] text-slate-600">
                    Failure Rate
                  </div>
                  <div
                    className="mt-1 text-[12px] font-semibold"
                    style={{ color: failed > 0 ? '#fda4af' : '#6ee7b7' }}
                  >
                    {failedRate}%
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Panel>
    </div>
  )
}
