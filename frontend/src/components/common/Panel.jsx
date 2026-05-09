export default function Panel({ title, eyebrow, description, actions, children, className = '' }) {
  return (
    <section className={`glass-panel rounded-[28px] p-5 ${className}`}>
      {(title || eyebrow || description || actions) ? (
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            {eyebrow ? <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-300">{eyebrow}</p> : null}
            {title ? <h2 className="mt-2 text-xl font-semibold text-white">{title}</h2> : null}
            {description ? <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
