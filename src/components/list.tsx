import type { MouseEvent, ReactNode } from 'react'
import { Link, useLocation } from 'wouter'
import { cn } from '../lib/utils'
import { Button } from './ui/button'
import { Spinner } from './ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Tabs, TabsList, TabsTrigger } from './ui/tabs'

/** Tabs and search on one line on wide screens, stacked on narrow ones. Goes between PageHeader and the list. */
export function ListToolbar({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between', className)}>{children}</div>
}

export interface FilterTab<T extends string> {
  value: T
  label: string
  /** Shown after the label in muted tabular type. Hidden when 0 or undefined. */
  count?: number
}

/** Status filters as pill tabs, with counts where they help ("Needs review 4"). Scrolls sideways on phones. */
export function FilterTabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (value: T) => void; tabs: FilterTab<T>[]; className?: string }) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as T)} className={className}>
      <TabsList className="max-w-full justify-start overflow-x-auto overflow-y-hidden no-scrollbar">
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value} className="flex-none">
            {t.label}
            {!!t.count && <span className="tabular text-sm text-muted-foreground">{t.count.toLocaleString()}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

/** "Showing 25 of 64" and a Show more button while there are more pages. */
export function ShowMore({ shown, total, hasMore, loading, onMore }: { shown: number; total?: number; hasMore: boolean; loading: boolean; onMore: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="tabular text-sm text-muted-foreground">
        Showing {shown.toLocaleString()}
        {total !== undefined && ` of ${total.toLocaleString()}`}
      </span>
      {hasMore && (
        <Button variant="outline" onClick={onMore} disabled={loading}>
          {loading && <Spinner data-icon="inline-start" />}
          Show more
        </Button>
      )}
    </div>
  )
}

export interface Column<T> {
  key: string
  header: ReactNode
  cell: (row: T) => ReactNode
  /** Classes for the cells, such as a fixed width ("w-40") or "text-right tabular" for numbers. */
  className?: string
  /** Hide the header text visually but keep it for screen readers, for action columns. */
  srHeader?: boolean
  align?: 'right'
}

const SHOW = {
  md: { table: 'hidden md:block', cards: 'md:hidden' },
  lg: { table: 'hidden lg:block', cards: 'lg:hidden' },
} as const

/**
 * Clicks on links, buttons and form controls inside a row should not also open the row; mark anything
 * else with data-row-click="ignore". Clicks inside a dialog or menu opened from the row bubble through
 * React's tree but not the DOM's, so they are ignored too.
 */
function fromControl(e: MouseEvent<HTMLElement>) {
  const target = e.target as HTMLElement
  if (!e.currentTarget.contains(target)) return true
  return !!target.closest('a, button, input, textarea, select, label, [role="combobox"], [data-row-click="ignore"]')
}

/**
 * A table on wide screens and a stack of cards on phones, from the same rows. With `rowHref`, the
 * whole row and the whole card open the record, and links inside still work on their own.
 */
export function ResponsiveTable<T>({
  rows,
  rowKey,
  columns,
  card,
  rowHref,
  rowClassName,
  breakpoint = 'md',
  label,
}: {
  rows: T[]
  rowKey: (row: T) => string
  columns: Column<T>[]
  /** What a row looks like as a card on narrow screens. */
  card: (row: T) => ReactNode
  rowHref?: (row: T) => string
  rowClassName?: (row: T) => string | undefined
  /** Below this width the cards show instead of the table. Use "lg" for tables with many columns. */
  breakpoint?: 'md' | 'lg'
  /** Names the table for screen readers, such as "Workspaces". */
  label?: string
}) {
  const [, navigate] = useLocation()
  const last = columns.length - 1
  return (
    <>
      <div className={cn('overflow-hidden rounded-3xl border bg-card', SHOW[breakpoint].table)}>
        <Table className="text-[0.9375rem]" aria-label={label}>
          <TableHeader className="bg-surface">
            <TableRow className="hover:bg-transparent">
              {columns.map((c, i) => (
                <TableHead key={c.key} className={cn(i === 0 && 'pl-6', i === last && 'pr-6', c.align === 'right' && 'text-right', c.className)}>
                  {c.srHeader ? <span className="sr-only">{c.header}</span> : c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const href = rowHref?.(row)
              return (
                <TableRow
                  key={rowKey(row)}
                  className={cn(href && 'cursor-pointer', rowClassName?.(row))}
                  onClick={href ? (e) => !fromControl(e) && navigate(href) : undefined}
                >
                  {columns.map((c, i) => (
                    <TableCell key={c.key} className={cn('py-3.5', i === 0 && 'pl-6', i === last && 'pr-6', c.align === 'right' && 'text-right', c.className)}>
                      {c.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      <ul className={cn('flex flex-col gap-3', SHOW[breakpoint].cards)} aria-label={label}>
        {rows.map((row) => {
          const href = rowHref?.(row)
          const className = cn('flex flex-col gap-3 rounded-3xl border bg-card p-5', rowClassName?.(row))
          return (
            <li key={rowKey(row)}>
              {href ? (
                <Link href={href} className={cn(className, 'press hover:border-input')}>
                  {card(row)}
                </Link>
              ) : (
                <div className={className}>{card(row)}</div>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
