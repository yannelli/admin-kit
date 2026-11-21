import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import { ChevronsUpDown, TriangleAlert } from 'lucide-react'
import { cn } from '../lib/utils'
import { Mono } from './page'
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from './ui/combobox'
import { Spinner } from './ui/spinner'

/** One choice from a list the server fetches live, such as a provider's models. */
export interface PickerItem {
  /** The stable id, shown in mono: "anthropic/claude-sonnet-4.5". */
  id: string
  /** The readable name: "Anthropic: Claude Sonnet 4.5". */
  name: string
  /** Right-hand figure, such as the price: "$3.00/M". */
  meta?: string
  /** Under the figure, such as "200K context". */
  metaDetail?: string
}

/**
 * Picks one item from a live list: name, id in mono, and a price or other figure on the right.
 * Typing filters by name or id. Items in `taken` show but can't be picked twice. A saved id that
 * the live list no longer has stays selected with a warning, so nothing changes behind anyone's back.
 */
export function LivePicker({
  id,
  value,
  onChange,
  items,
  loading,
  label,
  taken,
  takenNote = 'Already chosen',
  missingNote = 'The provider doesn’t list this right now.',
  placeholder = 'Choose a model',
  searchPlaceholder = 'Search by name or id',
  emptyText = 'Nothing matches',
  disabled,
  className,
}: {
  id?: string
  value: string
  onChange: (id: string) => void
  items: PickerItem[] | undefined
  loading: boolean
  /** Accessible name for the trigger. */
  label: string
  taken?: Set<string>
  takenNote?: string
  missingNote?: string
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  disabled?: boolean
  className?: string
}) {
  const list = items ?? []
  const known = list.find((m) => m.id === value)
  const selected: PickerItem | null = value ? (known ?? { id: value, name: value }) : null
  const options = selected && !known ? [selected, ...list] : list
  const unknown = !!selected && !known && !loading && !!items
  return (
    <div className={cn('flex min-w-0 flex-1 flex-col gap-1.5', className)}>
      <Combobox<PickerItem>
        items={options}
        value={selected}
        onValueChange={(m) => m && m.id !== value && onChange(m.id)}
        itemToStringLabel={(m) => m.name}
        itemToStringValue={(m) => m.id}
        isItemEqualToValue={(a, b) => a.id === b.id}
        filter={(m, query) => {
          const words = query.toLowerCase().split(/\s+/).filter(Boolean)
          const text = `${m.name} ${m.id}`.toLowerCase()
          return words.every((w) => text.includes(w))
        }}
        disabled={disabled}
      >
        <ComboboxPrimitive.Trigger
          id={id}
          aria-label={label}
          className={cn(
            'press flex min-h-14 w-full min-w-0 items-center gap-3 rounded-2xl border border-input bg-background px-4 py-2 text-left outline-none',
            'hover:bg-muted/40 data-popup-open:border-ring data-disabled:cursor-not-allowed data-disabled:opacity-50',
            unknown && 'border-warn',
          )}
        >
          {selected ? (
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[0.9375rem] font-medium">{known ? known.name : loading ? 'Loading…' : 'Not in the current list'}</span>
              <Mono className="truncate text-muted-foreground">{selected.id}</Mono>
            </span>
          ) : (
            <span className="flex-1 text-[0.9375rem] text-muted-foreground">{placeholder}</span>
          )}
          {known?.meta && <span className="tabular shrink-0 text-sm text-muted-foreground">{known.meta}</span>}
          {loading ? <Spinner className="size-4 shrink-0 text-muted-foreground" /> : <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />}
        </ComboboxPrimitive.Trigger>
        <ComboboxContent className="w-[min(34rem,var(--available-width))]">
          <ComboboxInput showTrigger={false} placeholder={searchPlaceholder} data-focus-ring="none" className="[&_input]:text-base" />
          <ComboboxEmpty>{loading ? 'Loading…' : emptyText}</ComboboxEmpty>
          <ComboboxList className="max-h-80">
            {(m: PickerItem) => {
              const isTaken = !!taken?.has(m.id) && m.id !== value
              return (
                <ComboboxItem key={m.id} value={m} disabled={isTaken} className="items-start py-2.5">
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[0.9375rem] font-medium">{m.name}</span>
                    <Mono className="truncate text-muted-foreground">{m.id}</Mono>
                    {isTaken && <span className="text-xs text-muted-foreground">{takenNote}</span>}
                  </span>
                  {(m.meta || m.metaDetail) && (
                    <span className="flex shrink-0 flex-col items-end gap-0.5 pt-0.5">
                      {m.meta && <span className="tabular text-sm">{m.meta}</span>}
                      {m.metaDetail && <span className="tabular text-xs text-muted-foreground">{m.metaDetail}</span>}
                    </span>
                  )}
                </ComboboxItem>
              )
            }}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      {unknown && (
        <span className="flex items-center gap-1.5 text-sm text-on-warn-container">
          <TriangleAlert className="size-4 shrink-0" />
          {missingNote}
        </span>
      )}
    </div>
  )
}
