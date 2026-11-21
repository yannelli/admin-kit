import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './ui/input-group'
import { useDebounced } from '../hooks/debounced'
import { cn } from '../lib/utils'

/** A search box that reports its text after a short pause, so lists don't refetch on every key. */
export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  className?: string
}) {
  const [text, setText] = useState(value)
  const settled = useDebounced(text.trim(), 300)
  // Report only settled text, and follow the value when it changes from outside (a link, Back).
  const [reported, setReported] = useState(value)
  useEffect(() => {
    if (settled !== reported) {
      setReported(settled)
      onChange(settled)
    }
  }, [settled, reported, onChange])
  if (value !== reported) {
    setReported(value)
    setText(value)
  }
  return (
    <InputGroup className={cn('h-11 w-full rounded-full bg-background sm:w-80', className)}>
      <InputGroupAddon>
        <Search className="text-muted-foreground" />
      </InputGroupAddon>
      <InputGroupInput type="search" data-focus-ring="none" aria-label={label} placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} className="text-base [&::-webkit-search-cancel-button]:hidden" />
      {text && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" variant="ghost" aria-label="Clear search" onClick={() => setText('')}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
