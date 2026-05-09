import { motion } from 'framer-motion'

export default function StatCard({ title, value, caption, icon: Icon, tone = 'cyan' }) {
  const toneMap = {
    cyan: 'from-cyan-400/30 to-sky-500/5 text-cyan-200',
    emerald: 'from-emerald-400/30 to-emerald-500/5 text-emerald-200',
    rose: 'from-rose-400/30 to-rose-500/5 text-rose-200',
    amber: 'from-amber-400/30 to-orange-500/5 text-amber-200',
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="chart-card relative overflow-hidden rounded-[24px] p-5"
    >
      <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${toneMap[tone] || toneMap.cyan}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">{title}</p>
          <p className="mt-4 text-display text-4xl font-semibold text-white">{value}</p>
          {caption ? <p className="mt-2 text-sm text-slate-400">{caption}</p> : null}
        </div>
        {Icon ? (
          <div className="rounded-2xl bg-slate-900/80 p-3 text-slate-200 ring-1 ring-slate-700/60">
            <Icon size={20} />
          </div>
        ) : null}
      </div>
    </motion.article>
  )
}
