import {
  ApiError,
  Button,
  buttonVariants,
  Confirm,
  date,
  dateTime,
  EmptyState,
  ErrorState,
  Fact,
  Facts,
  Meter,
  money,
  Mono,
  Note,
  PageHeader,
  ReasonDialog,
  Row,
  Section,
  SkeletonRows,
  StatusPill,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Timeline,
  timeAgo,
  toast,
} from 'admin-kit'
import { CircleAlert, RotateCw, SearchX } from 'lucide-react'
import { Link, useParams } from 'wouter'
import { useWorkspace, useWorkspaceAction } from '@/api/hooks'
import type { WorkspaceDetail } from '@/api/types'
import { WorkspaceStatus } from '@/components/bits'
import { EVENT_TONE, INVOICE_STATUS, PLANS } from '@/lib/words'

/** Back goes to the tab this workspace is listed under. */
const backHref = (w: WorkspaceDetail) => `/workspaces?status=${w.status === 'past_due' ? 'past_due' : w.status}`

function Actions({ w }: { w: WorkspaceDetail }) {
  const act = useWorkspaceAction(w.id)
  const lastPaid = w.invoices.find((i) => i.status === 'paid')
  return (
    <>
      {w.status === 'trialing' && (
        <Confirm
          trigger={<Button variant="ghost">Extend trial</Button>}
          title="Add 14 days to the trial?"
          description={`The trial would end on ${date((w.trial_ends_at ?? Date.now()) + 14 * 86_400_000)}. The owner gets an email saying so.`}
          confirmLabel="Extend trial"
          onConfirm={() => act.mutateAsync({ action: 'extend_trial', days: 14 }).then(() => toast.success('Trial extended by 14 days'))}
        />
      )}
      {w.status === 'past_due' && (
        <Confirm
          trigger={
            <Button variant="ghost">
              <RotateCw data-icon="inline-start" />
              Retry payment
            </Button>
          }
          title="Charge the card again now?"
          description={`Stripe tries the ${w.card ? `${w.card.brand} ending ${w.card.last4}` : 'saved card'} for ${money(w.mrr_usd)}. If it fails, the scheduled retries carry on.`}
          confirmLabel="Retry payment"
          onConfirm={() => act.mutateAsync({ action: 'retry_payment' }).then(() => toast.success('Payment went through'))}
        />
      )}
      {lastPaid && w.status !== 'cancelled' && (
        <ReasonDialog
          trigger={<Button variant="outline">Refund last payment</Button>}
          title={`Refund ${money(lastPaid.amount_usd)}?`}
          description={`Refunds invoice ${lastPaid.id} from ${date(lastPaid.issued_at)} to the card it was paid with. It takes 5 to 10 days to arrive.`}
          placeholder="Charged twice after the plan change on Nov 3"
          help="Required. Kept on the workspace's history for other admins. The owner gets Stripe's receipt."
          confirmLabel="Refund payment"
          onSubmit={(reason) =>
            act.mutateAsync({ action: 'refund', invoice_id: lastPaid.id, reason }).then(() => toast.success(`Refunded ${money(lastPaid.amount_usd)}`))
          }
        />
      )}
      {w.status === 'suspended' ? (
        <Confirm
          trigger={<Button>Restore</Button>}
          title={`Restore ${w.name}?`}
          description="Bookings open again and staff can sign in. Billing restarts on the current plan."
          confirmLabel="Restore workspace"
          onConfirm={() => act.mutateAsync({ action: 'restore' }).then(() => toast.success(`${w.name} is restored`))}
        />
      ) : (
        w.status !== 'cancelled' && (
          <ReasonDialog
            trigger={<Button variant="outline">Suspend</Button>}
            title={`Suspend ${w.name}?`}
            description="Staff are signed out and the booking page stops taking appointments. Existing bookings stay in place."
            placeholder="Card declined for 21 days after the grace period ended"
            help={`Required. Emailed to ${w.owner.email}, so write it for them.`}
            confirmLabel="Suspend and send reason"
            destructive
            onSubmit={(reason) => act.mutateAsync({ action: 'suspend', reason }).then(() => toast.success(`${w.name} is suspended. The owner has your reason.`))}
          />
        )
      )}
    </>
  )
}

function Notice({ w }: { w: WorkspaceDetail }) {
  if (w.status === 'suspended' && w.status_reason) {
    return (
      <div className="flex flex-col gap-1 rounded-3xl border bg-surface px-5 py-4">
        <span className="text-sm text-muted-foreground">Reason sent to the owner</span>
        <p className="text-[0.9375rem]">{w.status_reason}</p>
      </div>
    )
  }
  if (w.status === 'past_due') {
    return (
      <Note tone="warn" icon={<CircleAlert />}>
        The last payment failed. Stripe tries again {w.next_retry_at ? timeAgo(w.next_retry_at) : 'soon'}. If every retry fails, the workspace is suspended when the 7-day grace
        period ends.
      </Note>
    )
  }
  return null
}

function Details({ w }: { w: WorkspaceDetail }) {
  const plan = PLANS[w.plan]
  return (
    <Section title="Details" flush>
      <Facts>
        <Fact label="Owner">
          {w.owner.name} <span className="text-muted-foreground">{w.owner.email}</span>
        </Fact>
        <Fact label="Billing email">{w.billing_email}</Fact>
        <Fact label="Plan">
          {plan.label}, <span className="tabular">{money(plan.price)}</span> a month for {plan.seats} seats
          {w.seats > plan.seats && (
            <span className="block text-sm text-muted-foreground">
              Plus {w.seats - plan.seats} extra {w.seats - plan.seats === 1 ? 'seat' : 'seats'}
            </span>
          )}
        </Fact>
        <Fact label="Card">
          {w.card ? (
            <>
              {w.card.brand} ending <span className="tabular">{w.card.last4}</span>, expires <span className="tabular">{w.card.exp}</span>
            </>
          ) : (
            <span className="text-muted-foreground">No card yet</span>
          )}
        </Fact>
        <Fact label="Region">
          <Mono>{w.region}</Mono>
        </Fact>
        <Fact label="Booking page">
          <Mono>{w.slug}.sundial.example</Mono>
        </Fact>
        <Fact label="Created">{dateTime(w.created_at)}</Fact>
        {w.trial_ends_at && <Fact label="Trial ends">{date(w.trial_ends_at)}</Fact>}
      </Facts>
    </Section>
  )
}

function Usage({ w }: { w: WorkspaceDetail }) {
  return (
    <Section title="Last 30 days" flush>
      <Row label="Bookings">
        <span className="tabular">{w.bookings_30d.toLocaleString()}</span>
      </Row>
      <Row label="Staff seats" description={`${w.seats_used} of ${w.seats} in use`}>
        <Meter value={w.seats_used} max={w.seats} warnAt={1} label={`${w.seats_used} of ${w.seats} seats in use`} className="w-32" />
      </Row>
      <Row label="Locations">
        <span className="tabular">{w.locations}</span>
      </Row>
      <Row label="Assistant drafts" description="Replies the assistant wrote for staff to send">
        <span className="tabular">{w.drafts_30d.toLocaleString()}</span>
      </Row>
      <Row label="Monthly revenue">
        <span className="tabular">{w.mrr_usd ? money(w.mrr_usd) : '–'}</span>
      </Row>
    </Section>
  )
}

function Invoices({ w }: { w: WorkspaceDetail }) {
  return (
    <Section title="Invoices" description={w.invoices.length >= 6 ? 'The last six, newest first.' : undefined} flush>
      {w.invoices.length === 0 ? (
        <p className="px-5 py-5 text-[0.9375rem] text-muted-foreground sm:px-6">No invoices yet. The first one is issued when the trial ends.</p>
      ) : (
        <Table className="text-[0.9375rem]">
          <TableHeader className="bg-surface">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-6">Invoice</TableHead>
              <TableHead className="hidden sm:table-cell">Issued</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="pr-6">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {w.invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="py-3 pl-6">
                  <Mono>{inv.id}</Mono>
                  <span className="block text-sm text-muted-foreground sm:hidden">{date(inv.issued_at)}</span>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">{date(inv.issued_at)}</TableCell>
                <TableCell className="tabular text-right">{money(inv.amount_usd)}</TableCell>
                <TableCell className="w-28 pr-6 sm:w-32">
                  <StatusPill status={INVOICE_STATUS[inv.status]} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  )
}

function Body({ w }: { w: WorkspaceDetail }) {
  return (
    <>
      <PageHeader back={{ href: backHref(w), label: 'Workspaces' }} title={w.name}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[0.9375rem] text-muted-foreground">
          <WorkspaceStatus w={w} size="lg" />
          <Mono className="text-foreground">{w.id}</Mono>
          <span>Updated {timeAgo(w.updated_at)}</span>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <Actions w={w} />
          </div>
        </div>
      </PageHeader>
      <div className="flex flex-col gap-10">
        <Notice w={w} />
        <div className="grid items-start gap-10 xl:grid-cols-2 xl:gap-8">
          <Details w={w} />
          <Usage w={w} />
        </div>
        <Invoices w={w} />
        <Section id="history" title="History" flush>
          <Timeline events={w.events.map((e) => ({ at: e.at, title: e.message, actor: e.actor, tone: EVENT_TONE[e.kind] }))} />
        </Section>
      </div>
    </>
  )
}

export default function WorkspaceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const query = useWorkspace(id)
  if (query.data) return <Body w={query.data} />
  if (query.error instanceof ApiError && query.error.isNotFound) {
    return (
      <EmptyState
        icon={SearchX}
        title="No workspace with that id"
        description={<Mono>{id}</Mono>}
        action={
          <Link href="/workspaces?status=all" className={buttonVariants({ variant: 'outline' })}>
            See all workspaces
          </Link>
        }
      />
    )
  }
  if (query.error) return <ErrorState error={query.error} onRetry={() => query.refetch()} />
  return <SkeletonRows rows={4} />
}
