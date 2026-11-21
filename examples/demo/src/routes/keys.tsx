import {
  Button,
  type Column,
  Confirm,
  CreateSecretDialog,
  cn,
  date,
  dateTime,
  EmptyState,
  ErrorState,
  Mono,
  OptionCards,
  PageHeader,
  ResponsiveTable,
  SkeletonRows,
  StatusPill,
  timeAgo,
  useSearchState,
} from 'admin-kit'
import { KeyRound, Plus } from 'lucide-react'
import { useState } from 'react'
import { useCreateKey, useKeys, useRevokeKey } from '@/api/hooks'
import type { ApiKeySummary, CreateKeyRequest } from '@/api/types'

const ACCESS: { value: CreateKeyRequest['access']; label: string; description: string }[] = [
  { value: 'read', label: 'Read only', description: 'Can list workspaces, invoices and bookings.' },
  { value: 'full', label: 'Full access', description: 'Can also change plans, suspend workspaces and issue refunds.' },
]

function Revoke({ k }: { k: ApiKeySummary }) {
  const revoke = useRevokeKey()
  if (k.revoked_at) return null
  return (
    <Confirm
      trigger={
        <Button variant="ghost" size="sm">
          Revoke
        </Button>
      }
      title={`Revoke “${k.name}”?`}
      description={`Anything using ${k.prefix}… stops working right away. You can’t undo this; create a new key instead.`}
      confirmLabel="Revoke key"
      destructive
      onConfirm={() => revoke.mutateAsync(k.id)}
    />
  )
}

function AccessPill({ k }: { k: ApiKeySummary }) {
  // A revoked key can't do anything, so its access is history: plain muted text.
  if (k.revoked_at || k.access === 'read') return <span className="text-muted-foreground">{k.access === 'full' ? 'Full access' : 'Read only'}</span>
  return <StatusPill status={{ label: 'Full access', tone: 'info' }} pulse={false} />
}

function Activity({ k }: { k: ApiKeySummary }) {
  if (k.revoked_at) return <span title={dateTime(k.revoked_at)}>Revoked {date(k.revoked_at)}</span>
  return k.last_used_at ? <span title={dateTime(k.last_used_at)}>Used {timeAgo(k.last_used_at)}</span> : <span>Never used</span>
}

const COLUMNS: Column<ApiKeySummary>[] = [
  {
    key: 'key',
    header: 'Key',
    cell: (k) => (
      <div className="flex flex-col">
        <span className={cn('font-medium', k.revoked_at && 'line-through decoration-muted-foreground/40')}>{k.name}</span>
        <Mono className="text-sm text-muted-foreground">{k.prefix}…</Mono>
      </div>
    ),
  },
  { key: 'access', header: 'Access', cell: (k) => <AccessPill k={k} /> },
  {
    key: 'creator',
    header: 'Created by',
    cell: (k) => (
      <div className="flex max-w-52 flex-col">
        <span className="truncate">{k.created_by.name}</span>
        <span className="truncate text-sm text-muted-foreground">{date(k.created_at)}</span>
      </div>
    ),
  },
  { key: 'activity', header: 'Activity', className: 'text-muted-foreground', cell: (k) => <Activity k={k} /> },
  { key: 'revoke', header: 'Revoke', srHeader: true, cell: (k) => <div className="flex justify-end"><Revoke k={k} /></div> },
]

export default function Keys() {
  const keys = useKeys()
  const create = useCreateKey()
  const [access, setAccess] = useState<CreateKeyRequest['access']>('read')
  const [params, set] = useSearchState()
  const creating = params.get('new') === '1'
  // Active keys first, newest first within each group.
  const list = [...(keys.data?.items ?? [])].sort((a, b) => Number(!!a.revoked_at) - Number(!!b.revoked_at) || b.created_at - a.created_at)
  const active = list.filter((k) => !k.revoked_at).length

  return (
    <>
      <PageHeader
        title="API keys"
        description="Keys that scripts and other services use to call the Sundial admin API."
        actions={
          <Button onClick={() => set({ new: '1' })}>
            <Plus data-icon="inline-start" />
            Create API key
          </Button>
        }
      />
      {keys.error && !keys.data ? (
        <ErrorState error={keys.error} onRetry={() => keys.refetch()} />
      ) : keys.isPending ? (
        <SkeletonRows rows={4} />
      ) : list.length === 0 ? (
        <EmptyState icon={KeyRound} title="No API keys yet" description="Create one for each script or service, so you can revoke one without breaking the others." />
      ) : (
        <div className="flex flex-col gap-4">
          <p className="tabular px-1 text-sm text-muted-foreground">
            {active.toLocaleString()} active, {(list.length - active).toLocaleString()} revoked
          </p>
          <ResponsiveTable
            label="API keys"
            rows={list}
            rowKey={(k) => k.id}
            rowClassName={(k) => (k.revoked_at ? 'text-muted-foreground' : undefined)}
            columns={COLUMNS}
            card={(k) => (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{k.name}</span>
                  <AccessPill k={k} />
                </div>
                <Mono className="text-sm text-muted-foreground">{k.prefix}…</Mono>
                <span className="text-sm text-muted-foreground">
                  {k.created_by.name}, created {date(k.created_at)}. <Activity k={k} />
                </span>
                <div>
                  <Revoke k={k} />
                </div>
              </>
            )}
          />
        </div>
      )}
      <CreateSecretDialog
        open={creating}
        onOpenChange={(open) => {
          set({ new: open ? '1' : null })
          if (!open) setAccess('read')
        }}
        title="Create an API key"
        description="The key belongs to you. Anything holding it can do what its access allows, so give each script its own."
        namePlaceholder="Nightly export, Zapier sync"
        onCreate={(name) => create.mutateAsync({ name, access }).then((r) => r.secret)}
      >
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium">Access</span>
          <OptionCards label="Access" columns={2} value={access} onChange={setAccess} options={ACCESS} />
        </div>
      </CreateSecretDialog>
    </>
  )
}
