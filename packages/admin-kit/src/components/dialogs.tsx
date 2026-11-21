import { type FormEvent, type ReactElement, type ReactNode, useId, useState } from 'react'
import { CopyField } from './copy'
import { Note } from './status'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import { Field, FieldDescription, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { Spinner } from './ui/spinner'
import { Textarea } from './ui/textarea'

/**
 * A dialog that asks for a reason before doing something to someone: reject, suspend, ban, refund.
 * The confirm button stays disabled until there is text. Say in `help` who reads the reason.
 * Closes on success; stays open on failure so the text isn't lost.
 */
export function ReasonDialog({
  trigger,
  title,
  description,
  label = 'Reason',
  placeholder,
  help,
  confirmLabel,
  destructive,
  required = true,
  maxLength = 2000,
  onSubmit,
}: {
  trigger: ReactElement
  title: ReactNode
  description?: ReactNode
  label?: string
  /** A realistic example, such as "Card declined three times since Nov 2". */
  placeholder?: string
  /** Who sees it: "Required. Sent to the workspace owner." */
  help?: ReactNode
  confirmLabel: string
  destructive?: boolean
  required?: boolean
  maxLength?: number
  onSubmit: (reason: string) => Promise<unknown>
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await onSubmit(reason.trim())
      setOpen(false)
      setReason('')
    } catch {
      // The query client toasts the error. Keep the dialog and the text.
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="flex flex-col gap-6">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Textarea
              id={id}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={placeholder}
              required={required}
              autoFocus
              maxLength={maxLength}
              className="min-h-28"
            />
            {help && <FieldDescription>{help}</FieldDescription>}
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant={destructive ? 'destructive' : 'default'} disabled={(required && !reason.trim()) || busy}>
              {busy && <Spinner data-icon="inline-start" />}
              {confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Create something whose secret is shown exactly once: API keys, webhook signing secrets.
 * Step one asks for a name; step two shows the secret with a copy button and says it won't be shown again.
 * Put extra form fields in `children`; read their values in `onCreate`.
 */
export function CreateSecretDialog({
  open,
  onOpenChange,
  title,
  description,
  nameLabel = 'Name',
  namePlaceholder,
  nameHelp = 'So you can tell it apart from other keys later.',
  confirmLabel = 'Create key',
  revealTitle = 'Your new key',
  revealDescription = 'Copy it now and store it somewhere safe. It won’t be shown again, here or anywhere else.',
  secretLabel = 'API key',
  lostNote = 'If you lose it, revoke it and create a new one.',
  doneLabel = 'I’ve copied it',
  children,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  nameLabel?: string
  namePlaceholder?: string
  nameHelp?: ReactNode
  confirmLabel?: string
  revealTitle?: ReactNode
  revealDescription?: ReactNode
  secretLabel?: string
  lostNote?: ReactNode
  doneLabel?: string
  children?: ReactNode
  /** Create it and resolve with the plain-text secret. */
  onCreate: (name: string) => Promise<string>
}) {
  const id = useId()
  const [name, setName] = useState('')
  const [secret, setSecret] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next) {
      setSecret(null)
      setName('')
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      setSecret(await onCreate(name.trim()))
    } catch {
      // Toasted by the query client.
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{secret ? revealTitle : title}</DialogTitle>
          <DialogDescription>{secret ? revealDescription : description}</DialogDescription>
        </DialogHeader>
        {secret ? (
          <>
            <CopyField label={secretLabel} value={secret} multiline />
            {lostNote && <Note tone="warn">{lostNote}</Note>}
            <DialogFooter>
              <Button onClick={() => close(false)}>{doneLabel}</Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-6">
            <Field>
              <FieldLabel htmlFor={id}>{nameLabel}</FieldLabel>
              <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder={namePlaceholder} autoComplete="off" maxLength={64} required autoFocus />
              {nameHelp && <FieldDescription>{nameHelp}</FieldDescription>}
            </Field>
            {children}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => close(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim() || busy}>
                {busy && <Spinner data-icon="inline-start" />}
                {confirmLabel}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
