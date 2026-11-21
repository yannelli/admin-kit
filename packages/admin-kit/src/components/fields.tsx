import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import { Button } from './ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Spinner } from './ui/spinner'

export interface Choice<T extends string> {
  value: T
  label: string
  description?: ReactNode
}

/** A labelled single-choice Select whose trigger always shows the readable label, never the raw value. */
export function ChoiceSelect<T extends string>({
  id,
  value,
  onChange,
  options,
  disabled,
  ariaLabel,
  className,
  contentClassName,
}: {
  id?: string
  value: T
  onChange: (value: T) => void
  options: Choice<T>[]
  disabled?: boolean
  ariaLabel?: string
  className?: string
  /** For options with descriptions, give the list more room than the trigger, such as "w-72". */
  contentClassName?: string
}) {
  return (
    <Select
      items={options.map((o) => ({ value: o.value, label: o.label }))}
      value={value}
      onValueChange={(next) => next !== null && onChange(next as T)}
      disabled={disabled}
    >
      <SelectTrigger id={id} aria-label={ariaLabel} className={cn('w-full sm:w-64', className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className={contentClassName}>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.description ? (
              <span className="flex flex-col gap-0.5 whitespace-normal">
                <span>{o.label}</span>
                <span className="text-sm text-muted-foreground">{o.description}</span>
              </span>
            ) : (
              o.label
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export interface SaveBarProps {
  dirty: boolean
  pending: boolean
  onSave: () => void
  onReset: () => void
  disabled?: boolean
  label?: string
  /** Why saving is blocked, shown in place of the unsaved-changes note. */
  problem?: string | null
  /** Shown when there is nothing to save. */
  idleText?: string
}

/** Footer of an editable section: says when there are unsaved changes, offers Undo and Save. Save is disabled until something changes. */
export function SaveBar({ dirty, pending, onSave, onReset, disabled, label = 'Save changes', problem, idleText = '' }: SaveBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t bg-surface px-5 py-4 sm:px-6">
      <span role="status" className={cn('mr-auto text-sm', problem ? 'text-destructive' : 'text-muted-foreground')}>
        {problem ?? (dirty ? 'You have unsaved changes' : idleText)}
      </span>
      {dirty && (
        <Button type="button" variant="ghost" onClick={onReset} disabled={pending}>
          Undo
        </Button>
      )}
      <Button type="button" onClick={onSave} disabled={!dirty || pending || disabled}>
        {pending && <Spinner data-icon="inline-start" />}
        {label}
      </Button>
    </div>
  )
}

/** The page's one save bar. It sits at the end of the page, and floats in view while there are unsaved changes. */
export function StickySaveBar(props: SaveBarProps) {
  return (
    <div
      className={cn(
        'z-20 overflow-hidden rounded-3xl border bg-card [&>div]:border-t-0',
        props.dirty && 'sticky bottom-4 shadow-lg shadow-black/10 dark:shadow-black/60',
      )}
    >
      <SaveBar idleText="Everything on this page is saved" {...props} />
    </div>
  )
}
