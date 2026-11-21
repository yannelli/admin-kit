// Formatting for the numbers, money, sizes and times an admin panel shows. Everything uses the
// browser's locale except money, which takes an explicit currency.

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const dateTimeFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const timeFmt = new Intl.DateTimeFormat(undefined, { timeStyle: 'short' })

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000_000],
  ['month', 2_592_000_000],
  ['week', 604_800_000],
  ['day', 86_400_000],
  ['hour', 3_600_000],
  ['minute', 60_000],
]

/** "just now", "5 minutes ago", "yesterday", "in 3 days". Pair it with the full date in a title. */
export function timeAgo(ms: number | null | undefined, now = Date.now()): string {
  if (!ms) return 'never'
  const diff = ms - now
  if (Math.abs(diff) < 45_000) return 'just now'
  for (const [unit, size] of STEPS) {
    if (Math.abs(diff) >= size || unit === 'minute') return rtf.format(Math.round(diff / size), unit)
  }
  return 'just now'
}

/** "Nov 20, 2026, 3:04 PM" */
export const dateTime = (ms: number) => dateTimeFmt.format(ms)
/** "Nov 20, 2026" */
export const date = (ms: number) => dateFmt.format(ms)
/** "3:04 PM" */
export const time = (ms: number) => timeFmt.format(ms)

/** "Nov 14" for a UTC day like 2026-11-14. */
export const dayLabel = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })

/** "812 B", "4.2 MB", "31 MB" */
export function bytes(n: number): string {
  if (n < 1024) return `${n} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = n / 1024
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i += 1
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[i]}`
}

/** "1 seat", "3 seats", "1,204 bookings" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`

/** "Ines Calder" becomes "IC". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}

/** "128", "4.2K", "1.5M": short counts for tight spaces such as context windows. */
export function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`
  if (n >= 1000) return `${Math.round(n / 1000)}K`
  return String(n)
}

/** "42%" from 0.42. */
export const percent = (fraction: number, digits = 0) => `${(fraction * 100).toFixed(digits)}%`

const moneyFmt = new Map<string, Intl.NumberFormat>()
function moneyWith(currency: string, digits: number) {
  const key = `${currency}:${digits}`
  let fmt = moneyFmt.get(key)
  if (!fmt) {
    fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits })
    moneyFmt.set(key, fmt)
  }
  return fmt
}

/** Whole cents: "$1,240.00". Use for prices, invoices, budgets and caps. */
export const money = (n: number, currency = 'USD') => moneyWith(currency, 2).format(n)

/** Dollars with enough precision to tell small API calls apart: "$12.40", "$0.184", "$0.0007". */
export function usd(n: number): string {
  const abs = Math.abs(n)
  if (abs === 0 || abs >= 1) return moneyWith('USD', 2).format(n)
  if (abs >= 0.01) return moneyWith('USD', 3).format(n)
  return moneyWith('USD', 4).format(n)
}

/** Model prices are quoted per million tokens: "$3.00/M", "$0.080/M", "Free". */
export function perMillion(n: number): string {
  if (n === 0) return 'Free'
  return `${n < 0.1 ? moneyWith('USD', 3).format(n) : moneyWith('USD', 2).format(n)}/M`
}

/** "840 ms", "2.4 s", "3 min 12 s" */
export function duration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`
  return `${Math.floor(ms / 60_000)} min ${Math.round((ms % 60_000) / 1000)} s`
}
