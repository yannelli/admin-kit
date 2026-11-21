import { useState } from 'react'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Fields of `draft` that differ from `base`, so a save can send only what changed. */
export function changed<T extends object>(draft: T, base: T): Partial<T> {
  const out: Partial<T> = {}
  for (const key of Object.keys(draft) as (keyof T)[]) {
    if (!same(draft[key], base[key])) out[key] = draft[key]
  }
  return out
}

/**
 * Local edits over server data, for settings pages with one Save button.
 *
 * - `dirty` is true while the draft differs from what the server sent, so Save stays disabled until
 *   something changes, and turns back off if the person undoes their edit by hand.
 * - A clean draft follows the server (a refetch or another tab's save shows up). A dirty draft keeps
 *   the person's unsaved edits.
 * - After a successful save, put the server's answer in the query cache; the draft is then equal to
 *   it and becomes clean on its own.
 */
export function useDraft<T extends object>(source: T) {
  const [state, setState] = useState({ base: source, draft: source })
  let { base, draft } = state
  if (!same(source, base)) {
    const next = { base: source, draft: same(draft, base) ? source : draft }
    setState(next)
    base = next.base
    draft = next.draft
  }
  return {
    draft,
    dirty: !same(draft, base),
    /** Only the fields that differ from the server's copy. */
    changes: () => changed(draft, base),
    set: (patch: Partial<T>) => setState((s) => ({ ...s, draft: { ...s.draft, ...patch } })),
    update: (fn: (draft: T) => T) => setState((s) => ({ ...s, draft: fn(s.draft) })),
    reset: () => setState((s) => ({ ...s, draft: s.base })),
  }
}
