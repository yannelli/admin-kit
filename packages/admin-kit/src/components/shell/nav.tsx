import { Link, useLocation } from 'wouter'
import { cn } from '../../lib/utils'
import { toneContainer } from '../status'
import type { NavGroup, NavItem } from './types'

export function useIsActive() {
  const [pathname] = useLocation()
  return (item: NavItem) =>
    !item.external && (item.exact ? pathname === item.href || pathname === '' : pathname === item.href || pathname.startsWith(`${item.href}/`))
}

const ITEM = 'group/nav press relative flex h-11 items-center gap-3 rounded-full px-4 text-[0.9375rem] font-medium text-muted-foreground hover:text-foreground'

/**
 * A pill nav item. The active pill is the brand container; hovering grows a muted pill out of the
 * middle on the spring curve.
 */
function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon
  const inner = (
    <>
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 rounded-full transition-[scale,opacity] duration-500 ease-spring',
          active
            ? 'scale-x-100 bg-brand-container opacity-100'
            : 'scale-x-[0.6] bg-muted opacity-0 group-hover/nav:scale-x-100 group-hover/nav:opacity-100',
        )}
      />
      <Icon className="relative size-5 shrink-0" strokeWidth={active ? 2.25 : 1.75} />
      <span className="relative flex-1 truncate">{item.label}</span>
      {!!item.count && (
        <span className={cn('tabular relative rounded-full px-2 py-0.5 text-xs font-semibold', toneContainer(item.countTone ?? 'warn'))}>
          {item.count.toLocaleString()}
          {item.countLabel && <span className="sr-only"> {item.countLabel}</span>}
        </span>
      )}
    </>
  )
  if (item.external) {
    return (
      <a href={item.href} className={ITEM}>
        {inner}
      </a>
    )
  }
  return (
    <Link href={item.href} aria-current={active ? 'page' : undefined} data-active={active || undefined} className={cn(ITEM, 'data-active:text-on-brand-container')}>
      {inner}
    </Link>
  )
}

/** The sidebar's groups of pill links. Groups after the first get a hairline and an optional heading. */
export function NavList({ groups }: { groups: NavGroup[] }) {
  const isActive = useIsActive()
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {groups.map((group, i) => (
        <div key={group.label ?? i} className={cn('flex flex-col gap-1', i > 0 && 'border-t pt-4')}>
          {group.label && <span className="px-4 pb-1 text-sm text-muted-foreground">{group.label}</span>}
          <ul className="flex flex-col gap-1">
            {group.items.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <NavLink item={item} active={isActive(item)} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
