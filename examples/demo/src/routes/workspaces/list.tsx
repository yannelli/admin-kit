import {
  Button,
  type Column,
  EmptyState,
  ErrorState,
  FilterTabs,
  ListToolbar,
  money,
  Mono,
  PageHeader,
  ResponsiveTable,
  SearchField,
  ShowMore,
  SkeletonRows,
  TimeAgo,
  useSearchChoice,
  useSearchState,
} from 'admin-kit'
import { SearchX, Store } from 'lucide-react'
import { Link } from 'wouter'
import type { WorkspaceFilter } from '@/api/client'
import { useOverview, useWorkspaces } from '@/api/hooks'
import type { WorkspaceSummary } from '@/api/types'
import { planLine, WorkspaceStatus } from '@/components/bits'

const FILTERS = ['past_due', 'trialing', 'active', 'suspended', 'cancelled', 'all'] as const satisfies readonly WorkspaceFilter[]

const TABS: Record<(typeof FILTERS)[number], { label: string; empty: { title: string; description: string } }> = {
  past_due: { label: 'Past due', empty: { title: 'Nothing is past due', description: 'Workspaces whose last payment failed show up here while Stripe retries.' } },
  trialing: { label: 'Trials', empty: { title: 'No one is on a trial', description: 'New workspaces show up here for their first 14 days.' } },
  active: { label: 'Active', empty: { title: 'No paying workspaces yet', description: 'Workspaces with a paid subscription show up here.' } },
  suspended: { label: 'Suspended', empty: { title: 'Nothing is suspended', description: 'Workspaces you or the billing rules suspend show up here.' } },
  cancelled: { label: 'Cancelled', empty: { title: 'Nothing is cancelled', description: 'Workspaces whose owners cancel show up here.' } },
  all: { label: 'All', empty: { title: 'No workspaces yet', description: 'Every studio and clinic that signs up shows up here.' } },
}

const COLUMNS: Column<WorkspaceSummary>[] = [
  {
    key: 'workspace',
    header: 'Workspace',
    className: 'max-w-0 whitespace-normal',
    cell: (w) => (
      <div className="flex min-w-0 flex-col gap-0.5">
        <Link href={`/workspaces/${w.id}`} className="truncate font-medium hover:underline hover:underline-offset-4">
          {w.name}
        </Link>
        <span className="truncate text-sm text-muted-foreground">
          <Mono>{w.id}</Mono>, {planLine(w)}
        </span>
      </div>
    ),
  },
  {
    key: 'owner',
    header: 'Owner',
    className: 'w-56',
    cell: (w) => (
      <div className="flex max-w-56 flex-col">
        <span className="truncate">{w.owner.name}</span>
        <span className="truncate text-sm text-muted-foreground">{w.owner.email}</span>
      </div>
    ),
  },
  { key: 'status', header: 'Status', className: 'w-36', cell: (w) => <WorkspaceStatus w={w} /> },
  { key: 'mrr', header: 'Monthly', align: 'right', className: 'tabular w-28', cell: (w) => (w.mrr_usd ? money(w.mrr_usd) : <span className="text-muted-foreground">–</span>) },
  { key: 'updated', header: 'Updated', className: 'w-36 text-muted-foreground', cell: (w) => <TimeAgo ms={w.updated_at} /> },
]

function Card({ w }: { w: WorkspaceSummary }) {
  return (
    <>
      <div className="flex flex-col gap-0.5">
        <span className="font-medium break-words">{w.name}</span>
        <span className="text-sm text-muted-foreground">
          <Mono>{w.id}</Mono>, {planLine(w)}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <WorkspaceStatus w={w} />
        <span className="text-sm text-muted-foreground">
          {w.owner.name}, <TimeAgo ms={w.updated_at} />
        </span>
      </div>
    </>
  )
}

export default function Workspaces() {
  const [params, set] = useSearchState()
  const [status, setStatus] = useSearchChoice('status', FILTERS)
  const q = params.get('q') ?? ''
  const tab = TABS[status]
  const counts = useOverview().data?.counts
  const list = useWorkspaces(status, q)
  const { query } = list

  return (
    <>
      <PageHeader title="Workspaces" description="Every studio and clinic on Sundial, most recently updated first." />
      <ListToolbar>
        <FilterTabs
          value={status}
          onChange={setStatus}
          tabs={FILTERS.map((value) => ({
            value,
            label: TABS[value].label,
            count: value === 'past_due' ? counts?.past_due : value === 'trialing' ? counts?.trialing : undefined,
          }))}
        />
        <SearchField value={q} onChange={(next) => set({ q: next })} label="Search workspaces" placeholder="Search by name, id or owner" />
      </ListToolbar>
      {query.error && !query.data ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.isPending ? (
        <SkeletonRows rows={5} />
      ) : list.items.length === 0 ? (
        q ? (
          <EmptyState
            icon={SearchX}
            title="No workspaces match"
            description={`Nothing in ${tab.label.toLowerCase()} matches “${q}”.`}
            action={
              status !== 'all' && (
                <Button variant="outline" onClick={() => set({ status: 'all' })}>
                  Search all workspaces
                </Button>
              )
            }
          />
        ) : (
          <EmptyState icon={Store} title={tab.empty.title} description={tab.empty.description} />
        )
      ) : (
        <div className="flex flex-col gap-6">
          <ResponsiveTable label="Workspaces" rows={list.items} rowKey={(w) => w.id} rowHref={(w) => `/workspaces/${w.id}`} columns={COLUMNS} card={(w) => <Card w={w} />} />
          <ShowMore shown={list.items.length} total={list.total} hasMore={list.hasMore} loading={list.loadingMore} onMore={list.loadMore} />
        </div>
      )}
    </>
  )
}
