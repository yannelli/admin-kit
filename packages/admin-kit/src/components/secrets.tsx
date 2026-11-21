import { type FormEvent, type ReactNode, useId, useState } from 'react'
import { dateTime } from '../lib/format'
import type { StatusWords } from '../lib/tone'
import { Confirm } from './confirm'
import { Mono, Row, Section } from './page'
import { StatusPill } from './status'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Field, FieldDescription, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { Spinner } from './ui/spinner'

/**
 * What the server says about a write-only secret. The secret itself never comes back:
 * only whether it is set, its last four characters, and who changed it when.
 */
export interface SecretStatus {
  configured: boolean
  last4: string | null
  /** Epoch milliseconds. */
  updated_at?: number | null
  /** Username of whoever changed it. */
  updated_by?: string | null
}

/**
 * One third-party service's key on an Integrations page. The key is write-only: "Add key" or
 * "Replace key" opens a dialog with a password field, and afterwards only ••••last4 is shown.
 * Put extra Rows, such as a "Check connection" button, in `children`.
 */
export function SecretSection({
  title,
  description,
  status,
  statusWords,
  where,
  placeholder,
  help = 'Stored encrypted. Only the last four characters are ever shown again.',
  keyLabel = 'API key',
  noun = 'key',
  keyDescription,
  onSave,
  onRemove,
  removeDescription,
  children,
}: {
  title: string
  description?: ReactNode
  status: SecretStatus
  /** Override the status chip, for example to say the key comes from an environment variable. */
  statusWords?: Pick<StatusWords, 'label' | 'tone'>
  /** Where to get a key, with a link. Shown in the dialog. */
  where?: ReactNode
  /** The key's known prefix, such as "sk_live_…". */
  placeholder?: string
  help?: ReactNode
  /** The field's label in the dialog, such as "Restricted key" or "Webhook URL". */
  keyLabel?: string
  /** What the buttons call it: "Add key", "Replace webhook URL". */
  noun?: string
  /** Help under the Key row, such as where an environment-supplied key comes from. */
  keyDescription?: ReactNode
  onSave: (value: string) => Promise<unknown>
  /** Leave out to hide the Remove button. */
  onRemove?: () => Promise<unknown>
  removeDescription?: ReactNode
  children?: ReactNode
}) {
  const words = statusWords ?? (status.configured ? { label: 'Set', tone: 'ok' as const } : { label: 'Not set', tone: 'warn' as const })
  return (
    <Section
      title={title}
      description={description}
      flush
      actions={
        <>
          {status.configured && onRemove && (
            <Confirm
              trigger={<Button variant="ghost">Remove</Button>}
              title={`Remove the ${title} ${noun}?`}
              description={removeDescription ?? `Anything that uses ${title} stops working until a new ${noun} is added.`}
              confirmLabel={`Remove ${noun}`}
              destructive
              onConfirm={onRemove}
            />
          )}
          <SecretDialog title={title} replacing={status.configured} where={where} placeholder={placeholder} help={help} keyLabel={keyLabel} noun={noun} onSave={onSave} />
        </>
      }
    >
      <Row label="Status">
        <StatusPill status={words} pulse={false} />
      </Row>
      <Row label={keyLabel} description={keyDescription}>
        {status.last4 ? <Mono className="text-[0.9375rem]">••••{status.last4}</Mono> : <span className="text-[0.9375rem] text-muted-foreground">None</span>}
      </Row>
      {status.updated_at && (
        <Row label="Last changed">
          <span className="text-[0.9375rem] text-muted-foreground">
            {dateTime(status.updated_at)}
            {status.updated_by ? `, @${status.updated_by}` : ''}
          </span>
        </Row>
      )}
      {children}
    </Section>
  )
}

/** The Add or Replace key dialog on its own, for layouts other than SecretSection. */
export function SecretDialog({
  title,
  replacing,
  where,
  placeholder,
  help,
  keyLabel = 'API key',
  noun = 'key',
  onSave,
}: {
  title: string
  replacing: boolean
  where?: ReactNode
  placeholder?: string
  help?: ReactNode
  keyLabel?: string
  noun?: string
  onSave: (value: string) => Promise<unknown>
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await onSave(value.trim())
      setOpen(false)
      setValue('')
    } catch {
      // Toasted by the query client.
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setValue('')
      }}
    >
      <DialogTrigger render={<Button variant={replacing ? 'outline' : 'default'} />}>
        {replacing ? 'Replace' : 'Add'} {noun}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>
              {replacing ? 'Replace' : 'Add'} the {title} {noun}
            </DialogTitle>
            {where && <DialogDescription>{where}</DialogDescription>}
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={id}>{keyLabel}</FieldLabel>
            <Input
              id={id}
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={placeholder}
              autoComplete="off"
              spellCheck={false}
              autoFocus
              className="font-mono"
            />
            {help && <FieldDescription>{help}</FieldDescription>}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!value.trim() || busy}>
              {busy && <Spinner data-icon="inline-start" />}
              Save {noun}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Draft state for a write-only secret inside a larger settings form:
 * typed text sets it, `clear` removes it, and otherwise it stays as saved.
 */
export function useSecret() {
  const [value, setValue] = useState('')
  const [clear, setClear] = useState(false)
  return {
    value,
    clear,
    dirty: clear || value.length > 0,
    setValue: (next: string) => {
      setValue(next)
      setClear(false)
    },
    setClear: (next: boolean) => {
      setClear(next)
      if (next) setValue('')
    },
    reset: () => {
      setValue('')
      setClear(false)
    },
    /** For the save payload: a string sets it, null clears it, undefined leaves it alone. */
    patch: (): string | null | undefined => (clear ? null : value.trim() || undefined),
  }
}

export type Secret = ReturnType<typeof useSecret>

/** A password field for a secret that is already saved: it stays empty, and typing replaces it. */
export function SecretField({ id, label, saved, secret, description }: { id: string; label: string; saved: boolean; secret: Secret; description?: string }) {
  const help = secret.clear ? 'This will be removed when you save.' : description
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id={id}
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={secret.value}
          onChange={(e) => secret.setValue(e.target.value)}
          placeholder={saved && !secret.clear ? 'Saved. Type a new one to replace it' : secret.clear ? 'Will be removed' : ''}
          disabled={secret.clear}
          aria-describedby={help ? `${id}-help` : undefined}
          className="min-w-0 flex-1 font-mono sm:max-w-md"
        />
        {saved &&
          (secret.clear ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => secret.setClear(false)}>
              Keep it
            </Button>
          ) : (
            <Button type="button" variant="ghost" size="sm" onClick={() => secret.setClear(true)}>
              Remove
            </Button>
          ))}
      </div>
      {help && <FieldDescription id={`${id}-help`}>{help}</FieldDescription>}
    </Field>
  )
}
