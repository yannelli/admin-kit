import { useQueries } from '@tanstack/react-query'
import { Monitor, Moon, Palette, Search, Sun } from 'lucide-react'
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { useLocation } from 'wouter'
import { useDebounced } from '../../hooks/debounced'
import { prefsStore } from '../../lib/prefs'
import { cn } from '../../lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/dialog'
import { Kbd } from '../ui/kbd'
import { Spinner } from '../ui/spinner'
import type { CommandConfig, CommandItem, NavGroup } from './types'

/** Keeps items whose label, hint, keywords or group contain every typed word. */
export function filterCommands(items: CommandItem[], query: string): CommandItem[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return items
  return items.filter((i) => {
    const text = `${i.label} ${i.hint ?? ''} ${i.keywords ?? ''} ${i.group ?? ''}`.toLowerCase()
    return words.every((w) => text.includes(w))
  })
}

function grouped(items: CommandItem[]) {
  const groups = new Map<string, CommandItem[]>()
  for (const item of items) {
    const g = item.group ?? 'Do something'
    groups.set(g, [...(groups.get(g) ?? []), item])
  }
  return [...groups.entries()]
}

function staticItems(nav: NavGroup[], commands: CommandConfig | undefined, customize: boolean, openCustomize: () => void): CommandItem[] {
  return [
    ...nav.flatMap((g) =>
      g.items.map((item) => ({
        id: `nav-${item.external ? 'external-' : ''}${item.href}`,
        group: 'Go to',
        label: item.label,
        keywords: item.keywords,
        icon: item.icon,
        href: item.href,
        external: item.external,
      })),
    ),
    ...(commands?.actions ?? []).map((a) => ({ group: 'Do something', ...a })),
    { id: 'theme-light', group: 'Appearance', label: 'Use light theme', icon: Sun, run: () => prefsStore.set({ theme: 'light' }) },
    { id: 'theme-dark', group: 'Appearance', label: 'Use dark theme', icon: Moon, run: () => prefsStore.set({ theme: 'dark' }) },
    { id: 'theme-system', group: 'Appearance', label: 'Match this device’s theme', keywords: 'automatic system', icon: Monitor, run: () => prefsStore.set({ theme: 'system' }) },
    ...(customize
      ? [{ id: 'customize', group: 'Appearance', label: 'Customize the look', keywords: 'accent color text size bigger font density compact', icon: Palette, run: openCustomize }]
      : []),
  ]
}

/**
 * The ⌘K menu: one search box that jumps to any page, runs common actions, switches the theme,
 * and finds records through the app's `sources`. Arrow keys and Enter work; Esc closes.
 */
export function CommandMenu({
  open,
  onOpenChange,
  nav,
  commands,
  customize = false,
  openCustomize,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  nav: NavGroup[]
  commands?: CommandConfig
  customize?: boolean
  openCustomize: () => void
}) {
  const [, navigate] = useLocation()
  const all = staticItems(nav, commands, customize, openCustomize)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const term = useDebounced(query.trim(), 200)
  const sources = commands?.sources ?? []
  const settled = term === query.trim()

  const found = useQueries({
    queries: sources.map((s) => ({
      queryKey: ['admin-kit', 'command', s.id, term],
      queryFn: () => s.search(term),
      enabled: open && term.length >= (s.minLength ?? 2),
      staleTime: 10_000,
    })),
  })
  const sourceItems = sources.flatMap((s, i) =>
    query.trim().length >= (s.minLength ?? 2) ? (found[i].data ?? []).map((item) => ({ ...item, group: item.group ?? s.group })) : [],
  )
  const results = [...filterCommands(all, query), ...sourceItems]
  const groups = grouped(results)
  const searching = sources.some((s, i) => query.trim().length >= (s.minLength ?? 2) && (found[i].isFetching || !settled))

  useEffect(() => setActive(0), [query])
  useEffect(() => {
    if (!open) setQuery('')
  }, [open])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  // Run the command once the menu has finished closing, so a dialog it opens isn't dismissed with it.
  const pending = useRef<CommandItem | null>(null)
  const choose = (item: CommandItem | undefined) => {
    if (!item) return
    pending.current = item
    onOpenChange(false)
  }
  const perform = (item: CommandItem) => {
    if (item.run) item.run()
    else if (item.href && item.external) window.location.assign(item.href)
    else if (item.href) navigate(item.href)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = results.length - 1
    const moves: Record<string, () => number> = {
      ArrowDown: () => (active >= last ? 0 : active + 1),
      ArrowUp: () => (active <= 0 ? last : active - 1),
      Home: () => 0,
      End: () => last,
    }
    if (moves[e.key]) {
      e.preventDefault()
      setActive(moves[e.key]())
    } else if (e.key === 'Enter') {
      e.preventDefault()
      choose(results[active])
    }
  }

  let index = -1
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (isOpen || !pending.current) return
        const next = pending.current
        pending.current = null
        perform(next)
      }}
    >
      <DialogContent showCloseButton={false} className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">Search and commands</DialogTitle>
        <DialogDescription className="sr-only">Type to find a page, an action or a record. Use the arrow keys and Enter.</DialogDescription>
        <div className="flex items-center gap-3 border-b px-5">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            data-focus-ring="none"
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={commands?.placeholder ?? 'Search or jump to…'}
            className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground focus-visible:outline-none"
          />
          {searching ? <Spinner className="size-4 text-muted-foreground" /> : <Kbd>Esc</Kbd>}
        </div>
        <div ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-4 py-10 text-center text-muted-foreground">{searching ? 'Searching…' : <>Nothing matches “{query}”.</>}</p>
          )}
          {groups.map(([group, items]) => (
            <div key={group} role="group" aria-label={group} className="py-1">
              <div className="px-3 pt-2 pb-1.5 text-sm text-muted-foreground">{group}</div>
              {items.map((item) => {
                index += 1
                const i = index
                const Icon = item.icon
                return (
                  <div
                    key={item.id}
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onPointerMove={() => i !== active && setActive(i)}
                    onClick={() => choose(item)}
                    className={cn('flex h-12 cursor-pointer items-center gap-3 rounded-xl px-3 text-[0.9375rem]', i === active && 'bg-accent text-accent-foreground')}
                  >
                    <Icon className="size-5 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.hint && (
                      <span className={cn('max-w-[45%] shrink-0 truncate text-sm text-muted-foreground', item.monoHint && 'font-mono text-[0.8125rem]')}>
                        {item.hint}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
