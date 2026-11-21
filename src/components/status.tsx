import type { ReactNode } from 'react'
import type { StatusWords, Tone } from '../lib/tone'
import { cn } from '../lib/utils'

const DOT: Record<Tone, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  bad: 'bg-bad',
  info: 'bg-info',
  neutral: 'bg-muted-foreground/60',
}

const PILL: Record<Tone, string> = {
  ok: 'bg-ok-container text-on-ok-container',
  warn: 'bg-warn-container text-on-warn-container',
  bad: 'bg-bad-container text-on-bad-container',
  info: 'bg-info-container text-on-info-container',
  neutral: 'bg-muted text-muted-foreground',
}

const TEXT: Record<Tone, string> = {
  ok: 'text-on-ok-container',
  warn: 'text-on-warn-container',
  bad: 'text-on-bad-container',
  info: 'text-on-info-container',
  neutral: 'text-muted-foreground',
}

export function StatusDot({ tone, pulse, className }: { tone: Tone; pulse?: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn('relative inline-flex size-2.5 shrink-0', className)}>
      {pulse && <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60', DOT[tone])} />}
      <span className={cn('relative inline-flex size-full rounded-full', DOT[tone])} />
    </span>
  )
}

/** Tonal status chip. The label says the status in words, so color is never the only signal. */
export function StatusPill({
  status,
  size = 'default',
  pulse = status.tone === 'info',
  className,
}: {
  status: Pick<StatusWords, 'label' | 'tone'>
  size?: 'default' | 'lg'
  /** Info means "in progress" by default, so it pulses. Turn the pulse off for info chips that are not. */
  pulse?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-2 rounded-full font-medium whitespace-nowrap',
        size === 'lg' ? 'h-9 px-4 text-[0.9375rem]' : 'h-7 px-3 text-sm',
        PILL[status.tone],
        className,
      )}
    >
      <StatusDot tone={status.tone} pulse={pulse} className={size === 'lg' ? 'size-3' : undefined} />
      {status.label}
    </span>
  )
}

/** Text color that reads on the page background for a tone, such as a warning under a field. */
export const toneText = (tone: Tone) => TEXT[tone]

/** Fill and text colors for a tonal surface. */
export const toneContainer = (tone: Tone) => PILL[tone]

/** A short message on a tonal panel: "If you lose it, revoke it and create a new one." */
export function Note({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-2xl px-4 py-3 text-[0.9375rem]', PILL[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0 [&_svg]:size-4.5">{icon}</span>}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

/** Shown above settings the current person can see but not change. */
export function ReadOnlyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-muted px-5 py-3.5 text-[0.9375rem] text-muted-foreground">{children}</p>
}
