import { useState } from 'react'

export default function JsonViewer({ value, collapsed = false }) {
  const [copied, setCopied] = useState(false)
  const text = JSON.stringify(value, null, 2)

  async function copyToClipboard() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="rounded-[22px] border border-slate-700/80 bg-slate-950/70">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">JSON</span>
        <button
          type="button"
          onClick={copyToClipboard}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className={`overflow-auto px-4 py-4 text-xs leading-6 text-slate-200 ${collapsed ? 'max-h-56' : 'max-h-96'}`}>
        {text}
      </pre>
    </div>
  )
}
