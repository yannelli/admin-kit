import {
  Button,
  Confirm,
  EmptyState,
  Loading,
  Note,
  PageHeader,
  QueryState,
  Section,
  SkeletonRows,
  StatusPill,
  toast,
} from 'admin-kit'
import { useQuery } from '@tanstack/react-query'
import { Inbox, Info } from 'lucide-react'
import { api } from '@/api/client'
import { qk } from '@/api/query-keys'
import { WORKSPACE_STATUS } from '@/lib/words'

/** A request that always fails, so the real error path (QueryState, ErrorState, Try again) shows. */
function LiveError() {
  const query = useQuery({ queryKey: qk.broken, queryFn: api.broken, retry: false })
  return <QueryState query={query} loading={<SkeletonRows rows={1} />}>{() => null}</QueryState>
}

export default function States() {
  return (
    <>
      <PageHeader
        title="States"
        description="How every screen looks while it loads, when there is nothing to show, and when a request fails. Every page uses these same components."
      />
      <div className="flex flex-col gap-10">
        <Section title="Loading" description="SkeletonRows where content is coming; Loading for a whole-screen wait.">
          <div className="flex flex-col gap-6">
            <SkeletonRows rows={2} />
            <Loading className="py-6" />
          </div>
        </Section>

        <Section title="Empty" description="Say what goes here and how it gets filled. Offer the next step when there is one.">
          <EmptyState
            icon={Inbox}
            title="Nothing is past due"
            description="Workspaces whose last payment failed show up here while Stripe retries."
            action={<Button variant="outline">See all workspaces</Button>}
          />
        </Section>

        <Section title="Error" description="The server’s own sentence, on a soft red panel, with Try again. This is a real request to an endpoint that always fails.">
          <LiveError />
        </Section>

        <Section title="Status" description="One tone per status, and the words always say it too.">
          <div className="flex flex-wrap gap-2">
            {Object.values(WORKSPACE_STATUS).map((s) => (
              <StatusPill key={s.label} status={s} pulse={false} />
            ))}
            <StatusPill status={{ label: 'Syncing', tone: 'info' }} />
          </div>
        </Section>

        <Section title="Notes and toasts" description="Toasts confirm a finished action in a few words. Errors toast on their own from the query client.">
          <div className="flex flex-col gap-4">
            <Note tone="info" icon={<Info />}>
              Changes to billing rules apply from the next invoice. Invoices already issued stay as they are.
            </Note>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => toast.success('Settings saved')}>
                Success toast
              </Button>
              <Button variant="outline" onClick={() => toast.error('Postmark refused the message: the sender domain is not verified.')}>
                Error toast
              </Button>
              <Confirm
                trigger={<Button variant="outline">Confirm dialog</Button>}
                title="Delete the Bluebell Dance Academy workspace?"
                description="Every booking, client and invoice in it is removed. This can’t be undone."
                confirmLabel="Delete workspace"
                destructive
                typeToConfirm="Bluebell Dance Academy"
                onConfirm={() => toast.success('Nothing was deleted. This is the demo.')}
              />
            </div>
          </div>
        </Section>
      </div>
    </>
  )
}
