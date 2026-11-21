import { useState } from 'react'
import { Input } from './ui/input'
import { cn } from '../lib/utils'

const parse = (text: string, integer: boolean) => {
  const t = text.trim()
  if (!(integer ? /^\d+$/ : /^\d*\.?\d+$|^\d+\.$/).test(t)) return null
  return Number(t)
}

/**
 * A number typed freely, right-aligned in tabular figures, with optional words around it
 * ("Reject at 0.20", "$ 25.00", "14 days"). `onChange` only fires with valid values inside [min, max]; while the
 * text is not one, the field shows as invalid and `onValidChange(false)` lets the page block saving.
 */
export function NumberField({
  id,
  value,
  onChange,
  onValidChange,
  min = 0,
  max,
  integer = false,
  decimals,
  label,
  prefix,
  suffix,
  className,
}: {
  id?: string
  value: number
  onChange: (value: number) => void
  onValidChange?: (valid: boolean) => void
  min?: number
  max?: number
  integer?: boolean
  /** Show this many decimals, as in 0.20 or 25.00. */
  decimals?: number
  label?: string
  prefix?: string
  suffix?: string
  className?: string
}) {
  const show = (n: number) => (decimals === undefined ? String(n) : n.toFixed(decimals))
  const [text, setText] = useState(show(value))
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    if (parse(text, integer) !== value) setText(show(value))
  }
  const parsed = parse(text, integer)
  const valid = parsed !== null && parsed >= min && (max === undefined || parsed <= max)
  return (
    <div className="flex items-center gap-2">
      {prefix && <span className="text-muted-foreground">{prefix}</span>}
      <Input
        id={id}
        aria-label={label}
        inputMode={integer ? 'numeric' : 'decimal'}
        autoComplete="off"
        value={text}
        aria-invalid={!valid || undefined}
        onChange={(e) => {
          const next = e.target.value
          setText(next)
          const n = parse(next, integer)
          const ok = n !== null && n >= min && (max === undefined || n <= max)
          onValidChange?.(ok)
          if (ok && n !== value) {
            setSeen(n)
            onChange(n)
          }
        }}
        className={cn('tabular w-24 text-right', className)}
      />
      {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
    </div>
  )
}
