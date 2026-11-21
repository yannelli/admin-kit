import {
  Block,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  PageHeader,
  QueryState,
  Row,
  SaveBar,
  Section,
  Spinner,
  Switch,
  toast,
  useDraft,
} from 'admin-kit'
import { type FormEvent, useState } from 'react'
import { useMe, useSaveSettings, useSettings, useTestEmail } from '@/api/hooks'
import type { Settings } from '@/api/types'

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
/** "Sundial <billing@sundial.example>" or a bare address. */
const validSender = (from: string) => EMAIL.test(from.trim().replace(/^.*<(.+)>$/, '$1'))

/** A section with its own Save bar, for pages that mix a form with an unrelated action. */
function Sending({ settings }: { settings: Settings }) {
  const { draft, dirty, set, reset } = useDraft<Settings['email']>(settings.email)
  const save = useSaveSettings('Email settings saved')
  const fromInvalid = !validSender(draft.from)
  return (
    <Section id="sending" title="Sending" description="Sundial sends email through Postmark. The Postmark token is on the Integrations page." flush>
      <Block>
        <Field data-invalid={fromInvalid || undefined}>
          <FieldLabel htmlFor="email-from">Send from</FieldLabel>
          <Input
            id="email-from"
            value={draft.from}
            onChange={(e) => set({ from: e.target.value })}
            placeholder="Sundial <billing@sundial.example>"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={fromInvalid || undefined}
            className="font-mono text-[0.9375rem] sm:max-w-md"
          />
          <FieldDescription>The domain must be verified in Postmark. A name in front of the address is optional.</FieldDescription>
          {fromInvalid && <FieldError>Enter an email address, optionally with a name in front.</FieldError>}
        </Field>
      </Block>
      <Row
        label="Email owners about billing"
        htmlFor="notify-owners"
        description={draft.notify_owners ? 'Owners hear about failed payments, suspensions and refunds.' : 'Off. Owners see billing changes only when they sign in.'}
      >
        <Switch id="notify-owners" checked={draft.notify_owners} onCheckedChange={(notify_owners) => set({ notify_owners })} />
      </Row>
      <Row label="Weekly digest for the team" htmlFor="weekly-digest" description="Every Monday: new workspaces, cancellations and failed payments from the week before.">
        <Switch id="weekly-digest" checked={draft.weekly_digest} onCheckedChange={(weekly_digest) => set({ weekly_digest })} />
      </Row>
      <SaveBar dirty={dirty} pending={save.isPending} disabled={fromInvalid} onReset={reset} onSave={() => save.mutate({ ...settings, email: { ...draft, from: draft.from.trim() } })} />
    </Section>
  )
}

function TestEmail({ from }: { from: string }) {
  const me = useMe().data
  const [to, setTo] = useState(me?.email ?? '')
  const test = useTestEmail()
  const valid = EMAIL.test(to.trim())
  const submit = (e: FormEvent) => {
    e.preventDefault()
    test.mutate(to.trim(), { onSuccess: () => toast.success(`Test email sent to ${to.trim()}`) })
  }
  return (
    <Section id="test" title="Send a test email" description={`Sends a short message from ${from || 'the saved sender'} to check that Postmark accepts it. Uses the saved settings.`}>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field className="sm:max-w-sm">
          <FieldLabel htmlFor="test-to">Send to</FieldLabel>
          <Input id="test-to" type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@sundial.example" autoComplete="email" required />
        </Field>
        <Button type="submit" variant="outline" disabled={!valid || test.isPending}>
          {test.isPending && <Spinner data-icon="inline-start" />}
          Send test email
        </Button>
      </form>
    </Section>
  )
}

export default function EmailPage() {
  const settings = useSettings()
  return (
    <>
      <PageHeader title="Email" description="Who Sundial email comes from, and who hears about billing." />
      <QueryState query={settings}>
        {(data) => (
          <div className="flex flex-col gap-10">
            <Sending settings={data} />
            <TestEmail from={data.email.from} />
          </div>
        )}
      </QueryState>
    </>
  )
}
