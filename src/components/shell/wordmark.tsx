import type { ReactNode } from 'react'
import { Link } from 'wouter'
import { cn } from '../../lib/utils'

/**
 * The product name in type, with a muted "Admin" beside it. Pass `logo` for a logomark; with no
 * logo asset, the plain name reads better than a generated icon.
 */
export function Wordmark({
  name,
  suffix = 'Admin',
  logo,
  href = '/',
  className,
  onNavigate,
}: {
  name: string
  suffix?: string | null
  logo?: ReactNode
  href?: string
  className?: string
  onNavigate?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={`${name}${suffix ? ` ${suffix}` : ''}, home`}
      className={cn('press inline-flex w-fit items-center gap-2.5 rounded-xl px-2 py-1 text-xl tracking-[-0.035em]', className)}
    >
      {logo}
      <span className="inline-flex items-baseline gap-1.5">
        <span className="font-semibold">{name}</span>
        {suffix && <span className="font-normal text-muted-foreground">{suffix}</span>}
      </span>
    </Link>
  )
}
