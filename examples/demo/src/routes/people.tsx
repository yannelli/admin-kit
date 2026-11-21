import {
  Button,
  ChoiceSelect,
  type Column,
  Confirm,
  date,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  PageHeader,
  PersonLine,
  ReasonDialog,
  ResponsiveTable,
  SearchField,
  ShowMore,
  SkeletonRows,
  Spinner,
  StatusPill,
  TimeAgo,
  toast,
  useSearchState,
} from 'admin-kit'
import { Plus, SearchX, Users } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useInvite, useMe, useStaff, useUpdateStaff } from '@/api/hooks'
import type { StaffMember, StaffRole } from '@/api/types'
import { ROLES, roleLabel } from '@/lib/words'

function RoleControl({ person, isMe }: { person: StaffMember; isMe: boolean }) {
  const update = useUpdateStaff()
  if (isMe || !person.active) return <span className="text-[0.9375rem] text-muted-foreground">{roleLabel(person.role)}</span>
  return (
    <ChoiceSelect
      ariaLabel={`Role for ${person.name}`}
      value={person.role}
      onChange={(role) =>
        role !== person.role && update.mutate({ id: person.id, role }, { onSuccess: () => toast.success(`${person.name} is now ${role === 'admin' ? 'an' : 'a'} ${roleLabel(role).toLowerCase()}`) })
      }
      options={ROLES}
      disabled={update.isPending}
      className="w-36 sm:w-32"
      contentClassName="w-80"
    />
  )
}

function Access({ person, isMe }: { person: StaffMember; isMe: boolean }) {
  const update = useUpdateStaff()
  if (isMe) return null
  if (!person.active) {
    return (
      <Confirm
        trigger={
          <Button variant="outline" size="sm">
            Reactivate
          </Button>
        }
        title={`Reactivate ${person.name}?`}
        description={`They can sign in again as ${roleLabel(person.role).toLowerCase()}.`}
        confirmLabel="Reactivate"
        onConfirm={() => update.mutateAsync({ id: person.id, active: true }).then(() => toast.success(`${person.name} can sign in again`))}
      />
    )
  }
  return (
    <ReasonDialog
      trigger={
        <Button variant="ghost" size="sm">
          Deactivate
        </Button>
      }
      title={`Deactivate ${person.name}?`}
      description="They are signed out everywhere and can’t sign in until an admin reactivates them. Their history stays."
      placeholder="Left the company on Nov 30"
      help="Kept on the account so other admins know why."
      confirmLabel="Deactivate"
      destructive
      onSubmit={(reason) => update.mutateAsync({ id: person.id, active: false, reason }).then(() => toast.success(`${person.name} is deactivated`))}
    />
  )
}

function Person({ person, isMe }: { person: StaffMember; isMe: boolean }) {
  return (
    <PersonLine
      name={person.name}
      suffix={isMe ? ' (you)' : undefined}
      detail={
        <>
          {person.email}
          {!person.two_factor && person.active && <span className="text-on-warn-container">, no two-step sign-in</span>}
        </>
      }
      badge={!person.active && <StatusPill status={{ label: 'Deactivated', tone: 'neutral' }} className="h-6 px-2.5 text-xs" />}
    />
  )
}

function InviteDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<StaffRole>('support')
  const invite = useInvite()
  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setEmail('')
      setRole('support')
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const to = email.trim()
    invite.mutate(
      { email: to, role },
      {
        onSuccess: () => {
          close(false)
          toast.success(`Invite sent to ${to}`)
        },
      },
    )
  }
  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>Invite someone</DialogTitle>
            <DialogDescription>They get an email with a link that works for 7 days.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="invite-email">Work email</FieldLabel>
            <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@sundial.example" autoComplete="off" required autoFocus />
          </Field>
          <Field>
            <FieldLabel htmlFor="invite-role">Role</FieldLabel>
            <ChoiceSelect id="invite-role" value={role} onChange={setRole} options={ROLES} className="sm:w-full" />
            <FieldDescription>{ROLES.find((r) => r.value === role)?.description}.</FieldDescription>
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!email.trim() || invite.isPending}>
              {invite.isPending && <Spinner data-icon="inline-start" />}
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function People() {
  const [params, set] = useSearchState()
  const q = params.get('q') ?? ''
  const me = useMe().data
  const list = useStaff(q)
  const { query } = list

  const columns: Column<StaffMember>[] = [
    {
      key: 'person',
      header: 'Person',
      className: 'max-w-0',
      cell: (p) => (
        <div className="flex flex-col gap-1.5">
          <Person person={p} isMe={p.id === me?.id} />
          {!p.active && p.deactivated_reason && <span className="pl-13 text-sm whitespace-normal text-muted-foreground">{p.deactivated_reason}</span>}
        </div>
      ),
    },
    { key: 'seen', header: 'Last active', className: 'w-36 text-muted-foreground', cell: (p) => (p.last_seen_at ? <TimeAgo ms={p.last_seen_at} /> : 'Never signed in') },
    { key: 'joined', header: 'Joined', className: 'w-32 text-muted-foreground', cell: (p) => date(p.created_at) },
    { key: 'role', header: 'Role', className: 'w-40', cell: (p) => <RoleControl person={p} isMe={p.id === me?.id} /> },
    { key: 'access', header: 'Access', srHeader: true, className: 'w-32', cell: (p) => <div className="flex justify-end"><Access person={p} isMe={p.id === me?.id} /></div> },
  ]

  return (
    <>
      <PageHeader
        title="People"
        description="Everyone on the Sundial team who can sign in here, and what they can change."
        actions={
          <Button onClick={() => set({ invite: '1' })}>
            <Plus data-icon="inline-start" />
            Invite someone
          </Button>
        }
      />
      <div className="mb-6">
        <SearchField value={q} onChange={(next) => set({ q: next })} label="Search people" placeholder="Search by name, email or role" />
      </div>
      {query.error && !query.data ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.isPending ? (
        <SkeletonRows rows={5} />
      ) : list.items.length === 0 ? (
        q ? <EmptyState icon={SearchX} title="No one matches" description={`Nobody matches “${q}”.`} /> : <EmptyState icon={Users} title="No one here yet" description="Invite the first person to the team." />
      ) : (
        <div className="flex flex-col gap-6">
          <ResponsiveTable
            label="People"
            breakpoint="lg"
            rows={list.items}
            rowKey={(p) => p.id}
            columns={columns}
            card={(p) => (
              <>
                <Person person={p} isMe={p.id === me?.id} />
                {!p.active && p.deactivated_reason && <span className="text-sm text-muted-foreground">{p.deactivated_reason}</span>}
                <span className="text-sm text-muted-foreground">
                  Joined {date(p.created_at)}, {p.last_seen_at ? <>last active <TimeAgo ms={p.last_seen_at} /></> : 'never signed in'}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <RoleControl person={p} isMe={p.id === me?.id} />
                  <Access person={p} isMe={p.id === me?.id} />
                </div>
              </>
            )}
          />
          <ShowMore shown={list.items.length} total={list.total} hasMore={list.hasMore} loading={list.loadingMore} onMore={list.loadMore} />
        </div>
      )}
      <InviteDialog open={params.get('invite') === '1'} onOpenChange={(open) => set({ invite: open ? '1' : null })} />
    </>
  )
}
