export function formatDateTime(value) {
  if (!value) {
    return 'N/A'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'N/A'
  }

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatRelativeTime(value) {
  if (!value) {
    return 'Never'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Never'
  }

  const diff = date.getTime() - Date.now()
  const seconds = Math.round(diff / 1000)
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

  if (Math.abs(seconds) < 60) {
    return rtf.format(seconds, 'second')
  }

  const minutes = Math.round(seconds / 60)
  if (Math.abs(minutes) < 60) {
    return rtf.format(minutes, 'minute')
  }

  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) {
    return rtf.format(hours, 'hour')
  }

  return rtf.format(Math.round(hours / 24), 'day')
}

export function formatDuration(ms) {
  if (!ms && ms !== 0) {
    return 'N/A'
  }

  if (ms < 1000) {
    return `${ms} ms`
  }

  const seconds = ms / 1000
  if (seconds < 60) {
    return `${seconds.toFixed(1)} s`
  }

  const minutes = Math.floor(seconds / 60)
  const remainder = Math.round(seconds % 60)
  return `${minutes}m ${remainder}s`
}

export function statusTone(status) {
  if (status === 'COMPLETED') {
    return 'bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/20'
  }

  if (status === 'FAILED') {
    return 'bg-rose-400/12 text-rose-300 ring-1 ring-rose-400/20'
  }

  return 'bg-amber-400/12 text-amber-200 ring-1 ring-amber-400/20'
}
