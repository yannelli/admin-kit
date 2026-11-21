import { useLocation, useParams, useSearchParams } from 'wouter'

/**
 * Filters, tabs and search text live in the query string, so a reload, the Back button and a
 * pasted link all land on the same view. `set` merges a patch; empty values are removed.
 */
export function useSearchState() {
  const [params, setParams] = useSearchParams()
  const set = (patch: Record<string, string | null | undefined>) =>
    setParams(
      (prev) => {
        const out = new URLSearchParams(prev)
        for (const [k, v] of Object.entries(patch)) {
          if (v) out.set(k, v)
          else out.delete(k)
        }
        return out
      },
      { replace: true },
    )
  return [params, set] as const
}

/** Reads one search param as a value from a fixed list, falling back to the first. */
export function useSearchChoice<T extends string>(name: string, choices: readonly T[]): [T, (next: T) => void] {
  const [params, set] = useSearchState()
  const raw = params.get(name)
  const value = choices.includes(raw as T) ? (raw as T) : choices[0]
  return [value, (next) => set({ [name]: next === choices[0] ? null : next })]
}

/**
 * Tabs that live in the path (`/settings`, `/settings/email`). Use it inside a
 * route like `<Route path="/settings/:tab?">`. The first tab has the bare path.
 */
export function usePathTab<T extends string>(base: string, tabs: readonly T[]): [T, (tab: T) => void] {
  const { tab } = useParams<{ tab?: string }>()
  const [, navigate] = useLocation()
  const current = tabs.includes(tab as T) ? (tab as T) : tabs[0]
  const select = (next: T) => navigate(next === tabs[0] ? base : `${base}/${next}`, { replace: true })
  return [current, select]
}
