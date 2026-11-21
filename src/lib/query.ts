import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError, errorMessage } from './http'

/**
 * Put `meta` on a mutation instead of writing toast calls by hand:
 *   useMutation({ mutationFn, meta: { success: 'Key revoked' } })
 * Errors toast on their own. `quiet: true` turns the error toast off when the screen shows the error inline.
 * (A type alias, not an interface: react-query needs it to fit Record<string, unknown>.)
 */
export type ToastMeta = {
  success?: string
  quiet?: boolean
}

declare module '@tanstack/react-query' {
  interface Register {
    defaultError: Error
    mutationMeta: ToastMeta
  }
}

export interface QueryClientOptions {
  /** How long fetched data counts as fresh. 30 seconds by default. */
  staleTime?: number
  /** Called on any 401, after the http client has already started its redirect. */
  onUnauthorized?: () => void
}

/**
 * The query client every admin screen shares:
 * - a mutation toasts `meta.success` when it works and its error message when it fails;
 * - a first load that fails shows inline (QueryState / ErrorState), while a failed background
 *   refresh has nowhere to show, so it toasts;
 * - 4xx errors are not retried.
 */
export function createQueryClient(options: QueryClientOptions = {}) {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (error instanceof ApiError && error.isUnauthorized) return options.onUnauthorized?.()
        if (query.state.data !== undefined) toast.error(errorMessage(error), { id: `query:${errorMessage(error)}` })
      },
    }),
    mutationCache: new MutationCache({
      onSuccess: (_data, _vars, _ctx, mutation) => {
        if (mutation.meta?.success) toast.success(mutation.meta.success)
      },
      onError: (error, _vars, _ctx, mutation) => {
        if (error instanceof ApiError && error.isUnauthorized) return options.onUnauthorized?.()
        if (!mutation.meta?.quiet) toast.error(errorMessage(error))
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: options.staleTime ?? 30_000,
        refetchOnWindowFocus: true,
        retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2,
      },
    },
  })
}
