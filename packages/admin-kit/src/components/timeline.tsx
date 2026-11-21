import type { ReactNode } from 'react'
import { dateTime, time } from '../lib/format'
import type { Tone } from '../lib/tone'
import { cn } from '../lib/utils'
import { StatusDot } from './status'

export interface TimelineEvent {
  /** Epoch milliseconds. */
  at: number
  /** What happened, as a plain sentence: "Payment failed. Card declined by the bank." */
  title: ReactNode
  /** Who or what did it: "@icalder", "Stripe", "System". */
  actor?: ReactNode
  tone?: Tone
}

const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

/**
 * What happened to a record, oldest first. The first event of each day shows the full date;
 * the rest show only the time. Put it in a flush Section titled "History".
 */
export function Timeline({ events, empty = 'Nothing has happened yet.' }: { events: TimelineEvent[]; empty?: ReactNode }) {
  if (events.length === 0) return <p className="px-5 py-5 text-[0.9375rem] text-muted-foreground sm:px-6">{empty}</p>
  return (
    <ol className="flex flex-col px-5 py-5 sm:px-6">
      {events.map((e, i) => {
        const last = i === events.length - 1
        const showDate = i === 0 || !sameDay(events[i - 1].at, e.at)
        return (
          <li key={`${e.at}-${i}`} className="flex gap-4">
            <div className="flex w-2.5 flex-col items-center pt-1.5">
              <StatusDot tone={e.tone ?? 'neutral'} />
              {!last && <span aria-hidden className="mt-1.5 w-px flex-1 bg-border" />}
            </div>
            <div className={cn('flex min-w-0 flex-1 flex-col gap-0.5', !last && 'pb-5')}>
              <span className={cn('text-[0.9375rem]', e.tone === 'bad' && 'text-on-bad-container')}>{e.title}</span>
              <span className="text-sm text-muted-foreground">
                <time dateTime={new Date(e.at).toISOString()} title={dateTime(e.at)} className="tabular">
                  {showDate ? dateTime(e.at) : time(e.at)}
                </time>
                {e.actor && <>, {e.actor}</>}
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
