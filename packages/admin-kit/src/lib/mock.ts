// An in-memory stand-in for an admin API, for design work, demos and screenshots. Handlers run
// against plain arrays, so edits made in the UI stick until the page reloads.
import { ApiError, type Method } from './http'
import type { Page } from './pagination'

export const MIN = 60_000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR

export interface MockContext {
  method: Method
  /** Path with the base removed, such as "/workspaces/ws_123". */
  path: string
  /** Values from `:name` segments in the route pattern. */
  params: Record<string, string>
  query: URLSearchParams
  body: unknown
}

export type MockHandler = (ctx: MockContext) => unknown

/** Keys are "METHOD /path/:param", such as "GET /workspaces/:id". */
export type MockRoutes = Record<string, MockHandler>

export interface MockAdapter {
  handle<T>(method: Method, path: string, body?: unknown): Promise<T>
}

export interface MockOptions {
  routes: MockRoutes
  /** Removed from the front of every request path before matching, such as "/api/admin". */
  basePath?: string
  /** Simulated latency in ms as [min, max]. Reads default to 120–340, writes to 380–780. Pass false for none. */
  latency?: { read: [number, number]; write: [number, number] } | false
}

function compile(pattern: string) {
  const [method, path] = pattern.split(' ')
  const names: string[] = []
  const source = path.replace(/:([a-zA-Z_]+)/g, (_, name: string) => {
    names.push(name)
    return '([^/]+)'
  })
  return { method, regex: new RegExp(`^${source}/?$`), names }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const between = ([lo, hi]: [number, number]) => lo + Math.random() * (hi - lo)

export function createMockAdapter({ routes, basePath = '', latency }: MockOptions): MockAdapter {
  const table = Object.entries(routes).map(([pattern, handler]) => ({ ...compile(pattern), handler }))
  const delays = latency === false ? null : (latency ?? { read: [120, 340] as [number, number], write: [380, 780] as [number, number] })
  return {
    async handle<T>(method: Method, fullPath: string, body?: unknown): Promise<T> {
      const url = new URL(fullPath, 'http://mock')
      const path = url.pathname.startsWith(basePath) ? url.pathname.slice(basePath.length) || '/' : url.pathname
      if (delays) await wait(between(method === 'GET' ? delays.read : delays.write))
      for (const route of table) {
        if (route.method !== method) continue
        const m = path.match(route.regex)
        if (!m) continue
        const params = Object.fromEntries(route.names.map((n, i) => [n, decodeURIComponent(m[i + 1])]))
        const result = await route.handler({ method, path, params, query: url.searchParams, body })
        // Hand out copies so components can't change the store by accident.
        return (result === undefined ? undefined : structuredClone(result)) as T
      }
      throw new ApiError(404, `The mock has no route for ${method} ${path}.`)
    },
  }
}

/** Slices a list into a cursor page. The cursor is just the offset as a string. */
export function paginate<T>(items: T[], cursor: string | null, limit = 25): Page<T> {
  const start = cursor ? Number(cursor) : 0
  const slice = items.slice(start, start + limit)
  return { items: slice, next_cursor: start + limit < items.length ? String(start + limit) : null, total: items.length }
}

/** True when every word of `q` appears in one of the fields. Case-insensitive. */
export function matches(q: string, ...fields: (string | number | null | undefined)[]): boolean {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const text = fields.join(' ').toLowerCase()
  return words.every((w) => text.includes(w))
}

/** Deterministic random numbers in [0, 1), so every reload shows the same fixture numbers. */
export function seeded(seed: string): () => number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

/** Throw from a handler to answer with an error status and message. */
export function fail(status: number, message: string): never {
  throw new ApiError(status, message)
}
