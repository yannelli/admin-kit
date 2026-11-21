import type { MockAdapter } from './mock'

/** Any failed request. `message` is always a sentence a person can read in a toast. */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isUnauthorized() {
    return this.status === 401
  }
  get isForbidden() {
    return this.status === 403
  }
  get isNotFound() {
    return this.status === 404
  }
  /** The request never reached the server. */
  get isNetwork() {
    return this.status === 0
  }
}

/** What to say when the server sends no message of its own. Override any of them per app. */
export const DEFAULT_MESSAGES: Record<number, string> = {
  0: "Can't reach the server. Check your connection and try again.",
  400: 'Something in the request needs another look.',
  401: 'Your session ended. Sign in again.',
  403: 'Only admins can do that.',
  404: 'That could not be found. It may have been removed.',
  409: 'That changed while you were looking. Refresh and try again.',
  413: 'That is too large.',
  429: 'Too many requests. Wait a moment and try again.',
  500: 'The server had a problem. Try again in a moment.',
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Something went wrong.'
}

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpOptions {
  /** Prefix for every path, such as "/api/admin". */
  baseUrl?: string
  /** Sent with every mutation (not GET). Use it for a CSRF header the server checks, such as { 'X-App-Admin': '1' }. */
  mutationHeaders?: Record<string, string>
  /** Sent with every request. */
  headers?: Record<string, string>
  credentials?: RequestCredentials
  /**
   * Where to send the browser on a 401, such as "/login?next=/admin". The redirect happens once.
   * Set `onUnauthorized` instead to handle it yourself, or null to do nothing.
   */
  loginUrl?: string | null
  onUnauthorized?: () => void
  /** Replace any of the fallback sentences in DEFAULT_MESSAGES. */
  messages?: Partial<Record<number, string>>
  /** Pull a message out of an error body. Defaults to `{ error: "..." }`, `{ error: { message } }` or `{ message }`. */
  readError?: (body: unknown) => string | undefined
  /**
   * Serve requests from an in-memory adapter instead of the network, for design work and demos.
   * Pass a loader (`() => import('./mock').then((m) => m.adapter)`) so the fixtures stay out of the production bundle.
   */
  mock?: MockAdapter | (() => Promise<MockAdapter>) | null
}

function defaultReadError(body: unknown): string | undefined {
  if (!body || typeof body !== 'object') return undefined
  const b = body as { error?: unknown; message?: unknown }
  if (typeof b.error === 'string' && b.error) return b.error
  if (b.error && typeof b.error === 'object' && typeof (b.error as { message?: unknown }).message === 'string') {
    return (b.error as { message: string }).message
  }
  if (typeof b.message === 'string' && b.message) return b.message
  return undefined
}

/**
 * A small JSON client for an admin API. Errors become ApiError with a readable message (which the
 * query client turns into toasts), and a 401 sends the browser to the sign-in page once.
 */
export function createHttp(options: HttpOptions = {}) {
  const base = options.baseUrl ?? ''
  const messages = { ...DEFAULT_MESSAGES, ...options.messages }
  const fallback = (status: number): string => messages[status] ?? messages[500] ?? 'The server had a problem. Try again in a moment.'
  const readError = options.readError ?? defaultReadError
  let redirecting = false
  let mock: MockAdapter | null = null

  const unauthorized = () => {
    if (options.onUnauthorized) return options.onUnauthorized()
    if (!options.loginUrl || redirecting) return
    redirecting = true
    window.location.assign(options.loginUrl)
  }

  async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    if (options.mock) {
      mock ??= typeof options.mock === 'function' ? await options.mock() : options.mock
      try {
        return await mock.handle<T>(method, `${base}${path}`, body)
      } catch (error) {
        if (error instanceof ApiError && error.isUnauthorized) unauthorized()
        throw error
      }
    }
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (method !== 'GET') Object.assign(headers, options.mutationHeaders)
    let res: Response
    try {
      res = await fetch(`${base}${path}`, {
        method,
        credentials: options.credentials ?? 'same-origin',
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(0, fallback(0))
    }
    if (res.status === 401) {
      unauthorized()
      throw new ApiError(401, fallback(401))
    }
    if (res.status === 204) return undefined as T
    const data: unknown = await res.json().catch(() => null)
    if (!res.ok) throw new ApiError(res.status, readError(data) ?? fallback(res.status))
    return data as T
  }

  return {
    request,
    get: <T>(path: string) => request<T>('GET', path),
    post: <T>(path: string, body: unknown = {}) => request<T>('POST', path, body),
    put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
    patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
    del: <T = void>(path: string) => request<T>('DELETE', path),
  }
}

export type Http = ReturnType<typeof createHttp>

/** Builds "?a=1&b=2", skipping empty values. Returns "" when nothing is left. */
export function qs(params: Record<string, string | number | boolean | null | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

/** Short alias for encodeURIComponent, for ids in paths. */
export const enc = encodeURIComponent

/** Posts a plain HTML form, for endpoints that answer with a redirect, such as POST /logout. */
export function submitForm(action: string, method: 'post' | 'get' = 'post', fields: Record<string, string> = {}) {
  const form = document.createElement('form')
  form.method = method
  form.action = action
  form.hidden = true
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
}
