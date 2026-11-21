import type { ReactNode } from 'react'
import { Link } from 'wouter'
import type { Tone } from '../lib/tone'
import { cn } from '../lib/utils'
import { Progress } from './ui/progress'

const TILE: Record<Exclude<Tone, 'neutral'>, { box: string; label: string; detail: string }> = {
  warn: { box: 'border-transparent bg-warn-container text-on-warn-container', label: 'text-on-warn-container', detail: 'text-on-warn-container/80' },
  bad: { box: 'border-transparent bg-bad-container text-on-bad-container', label: 'text-on-bad-container', detail: 'text-on-bad-container/80' },
  ok: { box: 'border-transparent bg-ok-container text-on-ok-container', label: 'text-on-ok-container', detail: 'text-on-ok-container/80' },
  info: { box: 'border-transparent bg-info-container text-on-info-container', label: 'text-on-info-container', detail: 'text-on-info-container/80' },
}

/**
 * One number on the overview: a label, the value in large tabular type, and a line of context.
 * Give it a tone only when it needs someone, such as warn for "Needs review" above zero. With
 * `href` the whole tile links to the filtered list.
 */
export function StatTile({ label, value, detail, href, tone }: { label: ReactNode; value: number | string; detail?: ReactNode; href?: string; tone?: Tone }) {
  const t = tone && tone !== 'neutral' ? TILE[tone] : null
  const body = (
    <>
      <dt className={cn('text-sm', t ? t.label : 'text-muted-foreground')}>{label}</dt>
      <dd className="tabular text-[1.75rem] leading-tight font-semibold tracking-tight">{typeof value === 'number' ? value.toLocaleString() : value}</dd>
      {detail && <dd className={cn('text-sm', t ? t.detail : 'text-muted-foreground')}>{detail}</dd>}
    </>
  )
  const className = cn('flex flex-col gap-1 rounded-3xl border px-5 py-4', t ? t.box : 'bg-card')
  return href ? (
    <Link href={href} className={cn(className, 'press hover:border-input')}>
      <dl className="contents">{body}</dl>
    </Link>
  ) : (
    <dl className={className}>{body}</dl>
  )
}

/** Two tiles a row on phones, four on desktop. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid grid-cols-2 gap-3 lg:grid-cols-4', className)}>{children}</div>
}

/**
 * Progress against a limit, such as spend against a daily cap. The bar turns warn at `warnAt` and
 * red when the limit is reached.
 */
export function Meter({ value, max, label, warnAt = 0.8, className }: { value: number; max: number; label: string; warnAt?: number; className?: string }) {
  const share = max > 0 ? Math.min(1, value / max) : 1
  return (
    <Progress
      value={share * 100}
      aria-label={label}
      className={cn(
        '[&_[data-slot=progress-track]]:h-2',
        share >= 1 ? '[&_[data-slot=progress-indicator]]:bg-destructive' : share >= warnAt && '[&_[data-slot=progress-indicator]]:bg-warn',
        className,
      )}
    />
  )
}

/** A small label-over-value pair for summary rows: "Average day  $14.20". */
export function Figure({ label, value, detail, className }: { label: ReactNode; value: ReactNode; detail?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-0.5', className)}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="tabular text-xl font-semibold tracking-tight">{value}</dd>
      {detail && <dd className="text-sm text-muted-foreground">{detail}</dd>}
    </div>
  )
}
