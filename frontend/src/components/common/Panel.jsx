export default function Panel({ title, eyebrow, description, actions, children, className = '' }) {
  return (
    <section className={`glass-panel rounded-[26px] p-5 md:p-6 ${className}`}>
      {(title || eyebrow || description || actions) ? (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-cyan-400">
                {eyebrow}
              </p>
            ) : null}
            {title ? (
              <h2 className="text-display mt-2 text-xl font-bold text-white leading-tight">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-2 text-sm leading-[1.75] text-slate-400">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex flex-shrink-0 flex-wrap items-center gap-2.5">
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
