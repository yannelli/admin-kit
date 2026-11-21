import {
  BarChart,
  buttonVariants,
  dayLabel,
  ErrorState,
  Figure,
  Meter,
  money,
  Mono,
  PageHeader,
  Section,
  SkeletonRows,
  StatGrid,
  StatTile,
  TimeAgo,
  usd,
} from 'admin-kit'
import { ArrowRight } from 'lucide-react'
import { Link } from 'wouter'
import { useOverview } from '@/api/hooks'
import type { Overview as OverviewData } from '@/api/types'
import { planLine, WorkspaceStatus } from '@/components/bits'

function Tiles({ data }: { data: OverviewData }) {
  const { counts } = data
  return (
    <StatGrid>
      <StatTile
        label="Past due"
        value={counts.past_due}
        detail={counts.past_due ? 'Stripe is retrying their cards' : 'Every payment went through'}
        href="/workspaces?status=past_due"
        tone={counts.past_due ? 'warn' : undefined}
      />
      <StatTile label="On a trial" value={counts.trialing} detail={`${counts.trials_ending_7d} end this week`} href="/workspaces?status=trialing" />
      <StatTile label="Paying workspaces" value={counts.active} detail={`${money(data.mrr_usd)} a month`} href="/workspaces?status=active" />
      <StatTile label="New this week" value={counts.new_7d} detail={`${counts.total.toLocaleString()} in total`} />
    </StatGrid>
  )
}

function Payments({ data }: { data: OverviewData }) {
  const days = data.revenue
  const total = days.reduce((s, d) => s + d.new_usd + d.renewals_usd, 0)
  const today = days[days.length - 1]
  return (
    <section aria-label="Payments" className="grid gap-6 rounded-3xl border bg-card p-5 sm:p-6 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-10">
      <div className="flex flex-col gap-4">
        <span className="text-[0.9375rem] font-medium">Collected today</span>
        <div className="flex flex-col gap-1">
          <span className="tabular text-[2.25rem] leading-none font-semibold tracking-[-0.03em]">{money(data.today.collected_usd)}</span>
          <span className="tabular text-sm text-muted-foreground">from {data.today.payments} payments so far</span>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">New</dt>
            <dd className="tabular font-medium">{money(today?.new_usd ?? 0)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">Renewals</dt>
            <dd className="tabular font-medium">{money(today?.renewals_usd ?? 0)}</dd>
          </div>
        </dl>
        {data.today.failed > 0 && (
          <p className="text-sm text-muted-foreground">
            {data.today.failed} payments failed today.{' '}
            <Link href="/workspaces?status=past_due" className="font-medium text-foreground underline underline-offset-4">
              See past due
            </Link>
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="text-[0.9375rem] font-medium">Last {days.length} days</span>
          <span className="tabular text-sm text-muted-foreground">{money(total)} in total</span>
        </div>
        <BarChart
          summary={`Payments per day from ${dayLabel(days[0].day)} to ${dayLabel(today.day)}, ${money(total)} in total.`}
          data={days.map((d, i) => ({
            key: d.day,
            label: String(Number(d.day.slice(8))),
            title: dayLabel(d.day),
            values: { new: d.new_usd, renewals: d.renewals_usd },
            partial: i === days.length - 1,
          }))}
          series={[
            { key: 'new', label: 'New subscriptions' },
            { key: 'renewals', label: 'Renewals' },
          ]}
          format={money}
          note="Days are UTC. Today is shown lighter because it isn’t over."
        />
      </div>
    </section>
  )
}

function Assistant({ data }: { data: OverviewData }) {
  const { today_usd, cap_usd, drafts_today } = data.assistant
  const share = cap_usd > 0 ? today_usd / cap_usd : 1
  return (
    <Section title="Assistant" description="Reply drafts written for studios today, against the daily spending cap.">
      <div className="flex flex-col gap-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <Figure label="Spent today" value={money(today_usd)} detail={`of the ${money(cap_usd)} cap`} />
          <Figure label="Drafts today" value={drafts_today.toLocaleString()} />
          <Figure label="Average draft" value={usd(today_usd / Math.max(1, drafts_today))} />
        </dl>
        <Meter value={today_usd} max={cap_usd} label={`${Math.round(share * 100)}% of today’s cap used`} />
        <p className="text-sm text-muted-foreground">
          {Math.round(share * 100)}% used. The cap resets at midnight UTC.{' '}
          <Link href="/settings/assistant" className="font-medium text-foreground underline underline-offset-4">
            Change the cap
          </Link>
        </p>
      </div>
    </Section>
  )
}

function Recent({ list }: { list: OverviewData['recent'] }) {
  return (
    <Section
      title="Recently updated"
      flush
      actions={
        <Link href="/workspaces?status=all" className="rounded-full px-3 py-2 text-[0.9375rem] font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
          See all workspaces
        </Link>
      }
    >
      <ul>
        {list.map((w) => (
          <li key={w.id} className="border-b last:border-b-0">
            <Link href={`/workspaces/${w.id}`} className="flex flex-col gap-2 px-5 py-4 hover:bg-muted/50 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-medium">{w.name}</span>
                <span className="truncate text-sm text-muted-foreground">
                  <Mono>{w.id}</Mono>, {planLine(w)}, <TimeAgo ms={w.updated_at} />
                </span>
              </div>
              <WorkspaceStatus w={w} />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export default function Overview() {
  const overview = useOverview()
  const data = overview.data
  return (
    <>
      <PageHeader
        title="Overview"
        description="What needs you today, and how billing is going."
        actions={
          !!data?.counts.past_due && (
            <Link href="/workspaces?status=past_due" className={buttonVariants()}>
              Review past due
              <ArrowRight data-icon="inline-end" />
            </Link>
          )
        }
      />
      {overview.error && !data ? (
        <ErrorState error={overview.error} onRetry={() => overview.refetch()} />
      ) : !data ? (
        <SkeletonRows rows={4} />
      ) : (
        <div className="flex flex-col gap-10">
          <Tiles data={data} />
          <Payments data={data} />
          <Assistant data={data} />
          <Recent list={data.recent} />
        </div>
      )}
    </>
  )
}
