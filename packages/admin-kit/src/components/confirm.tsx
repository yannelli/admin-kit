import { type ReactElement, type ReactNode, useId, useState } from 'react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog'
import { Button } from './ui/button'
import { Field, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { Spinner } from './ui/spinner'

/**
 * A confirmation step around a trigger. It stays open while `onConfirm` runs, closes only when it
 * succeeds, and stays open on failure so the person can retry (the error toast comes from the query client).
 *
 * `typeToConfirm` adds a guard for things that can't be undone: the button stays
 * disabled until the person types that exact text, usually the record's name.
 */
export function Confirm({
  trigger,
  title,
  description,
  confirmLabel,
  destructive,
  typeToConfirm,
  onConfirm,
}: {
  trigger: ReactElement
  title: ReactNode
  description?: ReactNode
  /** Say what happens: "Revoke key", not "OK" or "Yes". */
  confirmLabel: string
  destructive?: boolean
  typeToConfirm?: string
  onConfirm: () => Promise<unknown> | unknown
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [typed, setTyped] = useState('')
  const blocked = typeToConfirm !== undefined && typed.trim() !== typeToConfirm.trim()
  const run = async () => {
    setBusy(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch {
      // The mutation layer already shows the error; keep the dialog open to retry.
    } finally {
      setBusy(false)
    }
  }
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setTyped('')
      }}
    >
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>
        {typeToConfirm !== undefined && (
          <Field>
            <FieldLabel htmlFor={id}>Type {typeToConfirm} to confirm</FieldLabel>
            <Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={typeToConfirm} autoComplete="off" />
          </Field>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <Button variant={destructive ? 'destructive' : 'default'} onClick={run} disabled={busy || blocked}>
            {busy && <Spinner data-icon="inline-start" />}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
