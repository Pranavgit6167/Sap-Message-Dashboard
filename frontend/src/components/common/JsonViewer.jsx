import { useState } from 'react'
import { Check, ClipboardCopy, ChevronDown, ChevronRight } from 'lucide-react'

function isEmpty(value) {
  if (value === null || value === undefined) return true
  if (typeof value === 'object') {
    if (Array.isArray(value)) return value.length === 0
    return Object.keys(value).length === 0
  }
  return false
}

function SyntaxHighlight({ text }) {
  // Tokenize JSON for syntax coloring
  const tokens = []
  const regex = /("(?:[^"\\]|\\.)*")\s*(:)?|(\btrue\b|\bfalse\b)|(\bnull\b)|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}[\],])/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'plain', value: text.slice(lastIndex, match.index) })
    }

    if (match[1] !== undefined) {
      // string or key
      if (match[2] !== undefined) {
        // object key
        tokens.push({ type: 'key', value: match[1] })
        tokens.push({ type: 'plain', value: ':' })
      } else {
        tokens.push({ type: 'string', value: match[1] })
      }
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'boolean', value: match[3] })
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'null', value: match[4] })
    } else if (match[5] !== undefined) {
      tokens.push({ type: 'number', value: match[5] })
    } else if (match[6] !== undefined) {
      tokens.push({ type: 'punctuation', value: match[6] })
    }

    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'plain', value: text.slice(lastIndex) })
  }

  const colorMap = {
    key: '#93c5fd',
    string: '#86efac',
    number: '#fcd34d',
    boolean: '#f9a8d4',
    null: '#94a3b8',
    punctuation: '#64748b',
    plain: '#94a3b8',
  }

  return (
    <>
      {tokens.map((token, i) => (
        <span key={i} style={{ color: colorMap[token.type] || '#e2e8f0' }}>
          {token.value}
        </span>
      ))}
    </>
  )
}

export default function JsonViewer({ value, collapsed = false, label = 'JSON' }) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(!collapsed)

  const isEmptyValue = isEmpty(value)
  const text = JSON.stringify(value, null, 2)
  const lineCount = text.split('\n').length

  async function copyToClipboard() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      className="overflow-hidden rounded-[18px]"
      style={{
        background: 'rgba(5, 10, 22, 0.85)',
        border: '1px solid rgba(51, 65, 85, 0.45)',
      }}
    >
      {/* ─── Header ─────────────────────────────────── */}
      <div
        className="flex items-center justify-between border-b px-4 py-2.5"
        style={{ borderColor: 'rgba(51, 65, 85, 0.40)' }}
      >
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1.5 text-left transition-colors hover:text-slate-200"
        >
          {expanded
            ? <ChevronDown size={13} className="text-slate-500" />
            : <ChevronRight size={13} className="text-slate-500" />
          }
          <span className="text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-500">
            {label}
          </span>
          {!isEmptyValue && (
            <span className="ml-1 text-[10px] text-slate-600">
              · {lineCount} lines
            </span>
          )}
        </button>

        {!isEmptyValue && (
          <button
            type="button"
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 rounded-[10px] border px-2.5 py-1 text-[11px] font-medium text-slate-300 transition-all hover:border-cyan-400/50 hover:text-white"
            style={{
              borderColor: copied ? 'rgba(16,185,129,0.45)' : 'rgba(51,65,85,0.65)',
              background: copied ? 'rgba(16,185,129,0.08)' : 'rgba(15,23,42,0.60)',
              color: copied ? '#6ee7b7' : undefined,
            }}
          >
            {copied ? <Check size={11} /> : <ClipboardCopy size={11} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>

      {/* ─── Content ─────────────────────────────────── */}
      {expanded && (
        isEmptyValue ? (
          <div className="flex items-center gap-2 px-4 py-3">
            <span className="text-[11px] text-slate-600 italic">empty</span>
          </div>
        ) : (
          <pre
            className="overflow-auto px-4 py-4 text-[12px] leading-[1.7]"
            style={{
              maxHeight: collapsed ? '200px' : '380px',
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace",
              tabSize: 2,
            }}
          >
            <SyntaxHighlight text={text} />
          </pre>
        )
      )}
    </div>
  )
}
