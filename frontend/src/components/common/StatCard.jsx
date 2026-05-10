import { motion } from 'framer-motion'

const toneConfig = {
  cyan: {
    gradient: 'linear-gradient(135deg, rgba(34,211,238,0.12), rgba(14,165,233,0.06))',
    border: 'rgba(34,211,238,0.20)',
    glow: 'rgba(34,211,238,0.12)',
    topLine: 'linear-gradient(90deg, rgba(34,211,238,0.80), rgba(14,165,233,0.40), transparent)',
    iconBg: 'rgba(34,211,238,0.12)',
    iconBorder: 'rgba(34,211,238,0.22)',
    iconColor: '#22d3ee',
    textColor: '#67e8f9',
  },
  emerald: {
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.10), rgba(5,150,105,0.05))',
    border: 'rgba(16,185,129,0.18)',
    glow: 'rgba(16,185,129,0.10)',
    topLine: 'linear-gradient(90deg, rgba(16,185,129,0.80), rgba(5,150,105,0.40), transparent)',
    iconBg: 'rgba(16,185,129,0.12)',
    iconBorder: 'rgba(16,185,129,0.22)',
    iconColor: '#10b981',
    textColor: '#6ee7b7',
  },
  rose: {
    gradient: 'linear-gradient(135deg, rgba(244,63,94,0.10), rgba(190,18,60,0.05))',
    border: 'rgba(244,63,94,0.18)',
    glow: 'rgba(244,63,94,0.10)',
    topLine: 'linear-gradient(90deg, rgba(244,63,94,0.80), rgba(190,18,60,0.40), transparent)',
    iconBg: 'rgba(244,63,94,0.12)',
    iconBorder: 'rgba(244,63,94,0.22)',
    iconColor: '#f43f5e',
    textColor: '#fda4af',
  },
  amber: {
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.10), rgba(217,119,6,0.05))',
    border: 'rgba(245,158,11,0.18)',
    glow: 'rgba(245,158,11,0.10)',
    topLine: 'linear-gradient(90deg, rgba(245,158,11,0.80), rgba(217,119,6,0.40), transparent)',
    iconBg: 'rgba(245,158,11,0.12)',
    iconBorder: 'rgba(245,158,11,0.22)',
    iconColor: '#f59e0b',
    textColor: '#fcd34d',
  },
  violet: {
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.10), rgba(109,40,217,0.05))',
    border: 'rgba(139,92,246,0.18)',
    glow: 'rgba(139,92,246,0.10)',
    topLine: 'linear-gradient(90deg, rgba(139,92,246,0.80), rgba(109,40,217,0.40), transparent)',
    iconBg: 'rgba(139,92,246,0.12)',
    iconBorder: 'rgba(139,92,246,0.22)',
    iconColor: '#8b5cf6',
    textColor: '#c4b5fd',
  },
}

export default function StatCard({ title, value, caption, icon: Icon, tone = 'cyan' }) {
  const config = toneConfig[tone] || toneConfig.cyan

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className="relative overflow-hidden rounded-[22px]"
      style={{
        background: config.gradient,
        border: `1px solid ${config.border}`,
        boxShadow: `0 0 28px ${config.glow}, 0 8px 32px rgba(2, 6, 23, 0.35), inset 0 1px 0 rgba(255,255,255,0.04)`,
      }}
    >
      {/* Top accent line */}
      <div
        className="absolute inset-x-0 top-0 h-px"
        style={{ background: config.topLine }}
      />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
              {title}
            </p>
            <p
              className="text-display mt-3.5 text-[2.2rem] font-bold leading-none tracking-tight"
              style={{ color: config.textColor }}
            >
              {value}
            </p>
            {caption ? (
              <p className="mt-2.5 text-xs leading-relaxed text-slate-500">{caption}</p>
            ) : null}
          </div>

          {Icon ? (
            <div
              className="flex-shrink-0 rounded-[14px] p-2.5"
              style={{
                background: config.iconBg,
                border: `1px solid ${config.iconBorder}`,
                color: config.iconColor,
              }}
            >
              <Icon size={18} />
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  )
}
