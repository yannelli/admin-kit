import { ShieldCheck } from 'lucide-react'
import type { ReactNode } from 'react'
import { ApiError } from '../lib/http'
import { EmptyState, ErrorState, Loading } from './states'

/**
 * Wraps the whole app: shows it only to people `allow` accepts. Signed-out people are already on
 * their way to the sign-in page (the http client redirects on 401), so they see a short wait.
 * Signed-in people without access get a plain explanation and a way out.
 */
export function AccessGate<T>({
  query,
  allow,
  title = 'Only admins can see this',
  description = 'You are signed in, but this account is not an admin. Ask the owner if you need access.',
  action,
  children,
}: {
  query: { data: T | undefined; error: unknown; refetch: () => unknown }
  allow: (me: T) => boolean
  title?: ReactNode
  description?: ReactNode
  /** Usually a link back to the main site. */
  action?: ReactNode
  children: ReactNode
}) {
  const { data, error } = query
  if (data !== undefined && allow(data)) return <>{children}</>
  if (error instanceof ApiError && error.isUnauthorized) return <Loading className="min-h-dvh" label="Taking you to sign in" />
  if (data !== undefined || (error instanceof ApiError && error.isForbidden)) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl items-center px-5">
        <EmptyState icon={ShieldCheck} title={title} description={description} className="w-full" action={action} />
      </div>
    )
  }
  if (error) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl items-center px-5">
        <ErrorState error={error} onRetry={() => query.refetch()} className="w-full" />
      </div>
    )
  }
  return <Loading className="min-h-dvh" />
}
