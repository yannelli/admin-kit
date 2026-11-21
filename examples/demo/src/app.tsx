import { AccessGate, AdminShell, buttonVariants, type CommandSource, Loading, submitForm, Wordmark } from 'admin-kit'
import { ExternalLink, KeyRound, Store, UserPlus } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Route, Router, Switch } from 'wouter'
import { api } from './api/client'
import { useMe, useOverview } from './api/hooks'
import { WORKSPACE_STATUS } from './lib/words'
import { buildNav } from './nav'
import NotFound from './routes/not-found'

const Overview = lazy(() => import('./routes/overview'))
const Workspaces = lazy(() => import('./routes/workspaces/list'))
const WorkspaceDetail = lazy(() => import('./routes/workspaces/detail'))
const People = lazy(() => import('./routes/people'))
const Keys = lazy(() => import('./routes/keys'))
const Billing = lazy(() => import('./routes/settings/billing'))
const Assistant = lazy(() => import('./routes/settings/assistant'))
const Email = lazy(() => import('./routes/settings/email'))
const Integrations = lazy(() => import('./routes/integrations'))
const States = lazy(() => import('./routes/states'))

/** Vite's base is `/admin/`; wouter wants it without the trailing slash. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

/** The ⌘K menu finds workspaces by name, id or owner as you type. */
const workspaceSearch: CommandSource = {
  id: 'workspaces',
  group: 'Workspaces',
  search: async (q) => {
    const page = await api.workspaces({ status: 'all', q, cursor: null, limit: 6 })
    return page.items.map((w) => ({
      id: `ws-${w.id}`,
      label: w.name,
      hint: `${w.id}, ${WORKSPACE_STATUS[w.status].label.toLowerCase()}`,
      monoHint: true,
      icon: Store,
      href: `/workspaces/${w.id}`,
    }))
  },
}

function Shell() {
  const me = useMe().data
  const counts = useOverview().data?.counts
  return (
    <AdminShell
      brand={<Wordmark name="Sundial" />}
      nav={buildNav(counts)}
      customize
      account={
        me && {
          name: me.name,
          detail: me.email,
          items: [{ label: 'View site', icon: ExternalLink, href: '/', external: true }],
          // Signing out is the site's own form post; it clears the session cookie and redirects.
          onSignOut: () => submitForm('/logout'),
        }
      }
      commands={{
        placeholder: 'Jump to a page, or find a workspace by name or id',
        actions: [
          { id: 'past-due', label: 'Review past-due workspaces', keywords: 'failed payments billing', icon: Store, href: '/workspaces?status=past_due' },
          { id: 'new-key', label: 'Create API key', keywords: 'token integration', icon: KeyRound, href: '/keys?new=1' },
          { id: 'invite', label: 'Invite someone', keywords: 'staff people add', icon: UserPlus, href: '/people?invite=1' },
        ],
        sources: [workspaceSearch],
      }}
    >
      <Suspense fallback={<Loading />}>
        <Switch>
          <Route path="/" component={Overview} />
          <Route path="/workspaces" component={Workspaces} />
          <Route path="/workspaces/:id" component={WorkspaceDetail} />
          <Route path="/people" component={People} />
          <Route path="/keys" component={Keys} />
          <Route path="/settings/billing" component={Billing} />
          <Route path="/settings/assistant" component={Assistant} />
          <Route path="/settings/email" component={Email} />
          <Route path="/integrations" component={Integrations} />
          <Route path="/states" component={States} />
          <Route component={NotFound} />
        </Switch>
      </Suspense>
    </AdminShell>
  )
}

export function App() {
  const me = useMe()
  return (
    <Router base={BASE}>
      <AccessGate
        query={me}
        allow={(m) => m.role === 'admin' || m.role === 'support' || m.role === 'viewer'}
        title="Only Sundial staff can see this"
        description="You are signed in, but this account is not on the Sundial team. Ask an admin if you need access."
        action={
          <a href="/" className={buttonVariants({ variant: 'outline' })}>
            View site
          </a>
        }
      >
        <Shell />
      </AccessGate>
    </Router>
  )
}
