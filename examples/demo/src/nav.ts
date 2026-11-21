import { ExternalLink, Gauge, House, KeyRound, Mail, PlugZap, MessageSquareText, Receipt, Store, Users } from 'lucide-react'
import type { NavGroup } from 'admin-kit'

/** The sidebar, in the order people use it. Counts come from the overview so the nav shows what needs someone. */
export function buildNav(counts?: { past_due: number }): NavGroup[] {
  return [
    {
      items: [
        { label: 'Overview', icon: House, href: '/', exact: true, keywords: 'home dashboard revenue today' },
        {
          label: 'Workspaces',
          icon: Store,
          href: '/workspaces',
          keywords: 'customers studios clinics accounts billing trial suspend',
          count: counts?.past_due,
          countLabel: 'past due',
        },
        { label: 'People', icon: Users, href: '/people', keywords: 'staff team roles invite deactivate' },
        { label: 'API keys', icon: KeyRound, href: '/keys', keywords: 'tokens integrations zapier revoke' },
      ],
    },
    {
      label: 'Settings',
      items: [
        { label: 'Billing', icon: Receipt, href: '/settings/billing', keywords: 'trial grace retries proration receipts stripe' },
        { label: 'Assistant', icon: MessageSquareText, href: '/settings/assistant', keywords: 'ai model openrouter drafts replies cap' },
        { label: 'Email', icon: Mail, href: '/settings/email', keywords: 'sender postmark test digest' },
        { label: 'Integrations', icon: PlugZap, href: '/integrations', keywords: 'stripe postmark openrouter slack secret credentials' },
      ],
    },
    {
      label: 'Kit',
      items: [{ label: 'States', icon: Gauge, href: '/states', keywords: 'empty error loading skeleton toast examples' }],
    },
    {
      items: [
        { label: 'View site', icon: ExternalLink, href: '/', external: true, keywords: 'public home' },
      ],
    },
  ]
}
