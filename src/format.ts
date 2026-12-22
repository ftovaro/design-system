import type { Unit } from './types'

// Number, size, duration and time formatting for the UI, in Colombian Spanish (comma
// decimals).

const locale = 'es-CO'

const decimals = (v: number) => (Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2)

export function formatNumber(v: number, digits = decimals(v)): string {
  return v.toLocaleString(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 })
}

export function formatPercent(v: number): string {
  return `${formatNumber(v, v >= 10 ? 0 : 1)} %`
}

const byteUnits = ['B', 'KiB', 'MiB', 'GiB', 'TiB']

export function splitBytes(v: number): { value: string, unit: string } {
  let i = 0
  let n = v
  while (Math.abs(n) >= 1024 && i < byteUnits.length - 1) {
    n /= 1024
    i++
  }
  return { value: formatNumber(n, n >= 100 ? 0 : 1), unit: byteUnits[i]! }
}

export function formatBytes(v: number): string {
  const { value, unit } = splitBytes(v)
  return `${value} ${unit}`
}

export function formatRate(v: number): string {
  return `${formatBytes(v)}/s`
}

export function formatDuration(seconds: number): string {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (d > 0) return `${d} d ${h} h`
  if (h > 0) return `${h} h ${m} min`
  return `${m} min`
}


export function formatterFor(unit: Unit): (v: number) => string {
  if (unit === 'count') return (v: number) => formatNumber(v, 0)
  if (unit === 'per_minute') return (v: number) => `${formatNumber(v, v < 10 ? 1 : 0)}/min`
  if (unit === 'seconds') return formatSeconds
  if (unit === 'celsius') return (v: number) => `${formatNumber(v, 1)} °C`
  return unit === 'percent' ? formatPercent : unit === 'bytes' ? formatBytes : formatRate
}

const timeFmt = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hour12: false })
const dayFmt = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric' })
const fullFmt = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

const dateFmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' })
const fullDateFmt = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' })

// Whole days, for daily series: "14 dic" and "lun, 14 dic".
export const formatDate = (unix: number) => dateFmt.format(unix * 1000).replace(' de ', ' ')
export const formatFullDate = (unix: number) => fullDateFmt.format(unix * 1000).replace(' de ', ' ')
// Whole months, for monthly series: "dic" and "diciembre de 2026".
const monthFmt = new Intl.DateTimeFormat(locale, { month: 'short' })
const fullMonthFmt = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
export const formatMonth = (unix: number) => monthFmt.format(unix * 1000)
export const formatFullMonth = (unix: number) => fullMonthFmt.format(unix * 1000)
export const formatTime = (unix: number) => timeFmt.format(unix * 1000)
export const formatDay = (unix: number) => dayFmt.format(unix * 1000)
export const formatDateTime = (unix: number) => fullFmt.format(unix * 1000)

const clockFmt = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
export const formatClock = (unix: number) => clockFmt.format(unix * 1000)

const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })

// "hace 3 minutos", "ayer"… from a unix time; "ahora" under a minute.
export function formatAgo(unix: number, now = Date.now() / 1000): string {
  const s = Math.round(unix - now)
  const abs = Math.abs(s)
  if (abs < 60) return 'ahora'
  if (abs < 3600) return relative.format(Math.round(s / 60), 'minute')
  if (abs < 86400) return relative.format(Math.round(s / 3600), 'hour')
  return relative.format(Math.round(s / 86400), 'day')
}

export function formatSeconds(v: number): string {
  return v < 1 ? `${formatNumber(v * 1000, 0)} ms` : `${formatNumber(v, 1)} s`
}
