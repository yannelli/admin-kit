import type { ReactNode } from 'react'
import { dateTime, initials, timeAgo } from '../lib/format'
import { cn } from '../lib/utils'

/** Initials in a circle. There are no stock avatars or generated faces in an admin panel. */
export function Monogram({ name, size = 'md', tone = 'muted', className }: { name: string; size?: 'sm' | 'md'; tone?: 'muted' | 'brand'; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full text-sm font-semibold',
        size === 'sm' ? 'size-9' : 'size-10',
        tone === 'brand' ? 'bg-brand-container text-on-brand-container' : 'bg-muted',
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

/** A person in a list: monogram, name, and one muted line (username, email). */
export function PersonLine({
  name,
  suffix,
  detail,
  badge,
  className,
}: {
  name: string
  /** Muted text after the name, such as " (you)". */
  suffix?: ReactNode
  detail?: ReactNode
  /** A small chip after the name, such as a "Deactivated" StatusPill. */
  badge?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <Monogram name={name} />
      <div className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium">
            {name}
            {suffix && <span className="font-normal text-muted-foreground">{suffix}</span>}
          </span>
          {badge}
        </span>
        {detail && <span className="truncate text-sm text-muted-foreground">{detail}</span>}
      </div>
    </div>
  )
}

/** "5 minutes ago", with the exact date and time on hover and in the markup. */
export function TimeAgo({ ms, className }: { ms: number; className?: string }) {
  return (
    <time dateTime={new Date(ms).toISOString()} title={dateTime(ms)} className={className}>
      {timeAgo(ms)}
    </time>
  )
}
