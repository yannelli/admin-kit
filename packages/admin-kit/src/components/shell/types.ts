import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Tone } from '../../lib/tone'

export interface NavItem {
  label: string
  icon: LucideIcon
  /** Path inside the app's router base, such as "/workspaces". */
  href: string
  /** Match only this exact path. Use it for the overview at "/". */
  exact?: boolean
  /** Extra words the command menu matches, such as "tokens integrations" for API keys. */
  keywords?: string
  /** A count pill after the label, such as items waiting for someone. Hidden when 0 or undefined. */
  count?: number
  /** Read after the count by screen readers: "waiting for review". */
  countLabel?: string
  /** Defaults to warn: a count in the nav means something needs a person. */
  countTone?: Tone
  /** Leaves the app with a full page load, for links such as "View site". */
  external?: boolean
}

export interface NavGroup {
  /** Small muted heading, such as "Settings". Leave it out for the first group. */
  label?: string
  items: NavItem[]
}

export interface CommandItem {
  id: string
  label: string
  icon: LucideIcon
  /** Heading the item is listed under. Actions default to "Do something". */
  group?: string
  /** Muted text on the right, such as an id and a status. */
  hint?: string
  /** Show the hint in mono, for ids. */
  monoHint?: boolean
  keywords?: string
  /** Go here when chosen. */
  href?: string
  /** `href` leaves the app. */
  external?: boolean
  /** Or run this. It runs after the menu has closed, so it can open a dialog. */
  run?: () => void
}

/**
 * Live results in the command menu, such as records found by id or name. `search` runs once the
 * query reaches `minLength` (2 by default), debounced, and is cached by react-query.
 */
export interface CommandSource {
  id: string
  /** Heading for its results, such as "Workspaces". */
  group: string
  minLength?: number
  search: (query: string) => Promise<CommandItem[]>
}

export interface CommandConfig {
  /** Things to do, such as "Create API key" or "Open the review queue". */
  actions?: CommandItem[]
  sources?: CommandSource[]
  /** The search box's placeholder. Name what it can find: "Jump to a page, or find a workspace by name or id". */
  placeholder?: string
}

export interface AccountMenuItem {
  label: string
  icon: LucideIcon
  href?: string
  external?: boolean
  run?: () => void
}

export interface AccountConfig {
  name: string
  /** Second line, usually the email address. */
  detail?: string
  items?: AccountMenuItem[]
  /** Leave out to hide "Sign out". For a POST /logout form, use `() => submitForm('/logout')`. */
  onSignOut?: () => void
}

export interface AdminShellProps {
  /** The sidebar's top-left: usually <Wordmark name="…" />. */
  brand: ReactNode
  /** A smaller brand for the mobile bar. Defaults to `brand`. */
  mobileBrand?: ReactNode
  nav: NavGroup[]
  account?: AccountConfig | null
  commands?: CommandConfig
  /** Offer the Customize panel (accent, text size, spacing) in the account menu and command menu. */
  customize?: boolean
  /** Full-width notice above the page, such as an offline banner. */
  banner?: ReactNode
  children: ReactNode
}
