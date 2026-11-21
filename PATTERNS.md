# Patterns

Recipes for each kind of admin page, with the code that produces them. Every recipe is running in `examples/demo`; the file to read is named under each heading. Imports come from `'admin-kit'` (or `'@/admin-kit'` if you copied it in).

1. [App setup](#1-app-setup)
2. [The API layer](#2-the-api-layer)
3. [Mock mode](#3-mock-mode)
4. [Overview](#4-overview)
5. [List page](#5-list-page)
6. [Detail page](#6-detail-page)
7. [People and roles](#7-people-and-roles)
8. [API keys: secret shown once](#8-api-keys-secret-shown-once)
9. [Settings page with one Save button](#9-settings-page-with-one-save-button)
10. [A section with its own Save, next to an action](#10-a-section-with-its-own-save-next-to-an-action)
11. [Integrations: write-only secrets](#11-integrations-write-only-secrets)
12. [Tabbed settings](#12-tabbed-settings)
13. [Command menu](#13-command-menu)
14. [Loading, empty and error](#14-loading-empty-and-error)
15. [Words](#15-words)

## 1. App setup

Files: `examples/demo/{index.html,vite.config.ts,src/main.tsx,src/app.tsx,src/nav.ts,src/index.css}`

`vite.config.ts` serves the app under a base path, as it will sit behind the real site:

```ts
export default defineConfig({
  base: '/admin/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  server: { proxy: { '/api': 'http://localhost:8787', '/login': 'http://localhost:8787' } },
})
```

`index.html` applies the saved theme before the first paint. Keep the storage key the same as in `initPrefs`:

```html
<html lang="en" data-accent="ink" data-text="default" data-density="comfortable">
  <head>
    <meta name="theme-color" content="#ffffff" />
    <meta name="color-scheme" content="light dark" />
    <script>
      try {
        var p = JSON.parse(localStorage.getItem('myapp-admin-prefs') || '{}')
        var d = document.documentElement
        var dark = p.theme === 'dark' || (p.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
        if (dark) d.classList.add('dark')
        d.dataset.accent = p.accent || 'ink'
        d.dataset.text = p.textSize || 'default'
        d.dataset.density = p.density || 'comfortable'
        document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#000000' : '#ffffff')
      } catch (e) {}
    </script>
  </head>
```

(`themeScript('myapp-admin-prefs')` returns the same script as a string, if you render the HTML yourself.)

`src/index.css`:

```css
@import "tailwindcss";
@import "admin-kit/styles.css";
```

`src/main.tsx`:

```tsx
import './index.css'
import { AdminProviders, createQueryClient, initPrefs } from 'admin-kit'

initPrefs({ storageKey: 'myapp-admin-prefs' })
const queryClient = createQueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminProviders queryClient={queryClient}>
      <App />
    </AdminProviders>
  </StrictMode>,
)
```

`src/app.tsx` puts the router base, the access check and the shell together. The nav is plain data, so counts from the overview can go straight into it:

```tsx
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

function Shell() {
  const me = useMe().data
  const counts = useOverview().data?.counts
  return (
    <AdminShell
      brand={<Wordmark name="Sundial" />}
      nav={buildNav(counts)}
      customize
      account={me && {
        name: me.name,
        detail: me.email,
        items: [{ label: 'View site', icon: ExternalLink, href: '/', external: true }],
        onSignOut: () => submitForm('/logout'),
      }}
      commands={{ placeholder: 'Jump to a page, or find a workspace by name or id', actions, sources: [workspaceSearch] }}
    >
      <Suspense fallback={<Loading />}>
        <Switch>
          <Route path="/" component={Overview} />
          <Route path="/workspaces" component={Workspaces} />
          <Route path="/workspaces/:id" component={WorkspaceDetail} />
          {/* … */}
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
      <AccessGate query={me} allow={(m) => m.role === 'admin'} title="Only Sundial staff can see this" action={<a href="/" className={buttonVariants({ variant: 'outline' })}>View site</a>}>
        <Shell />
      </AccessGate>
    </Router>
  )
}
```

```ts
// src/nav.ts
export function buildNav(counts?: { past_due: number }): NavGroup[] {
  return [
    { items: [
      { label: 'Overview', icon: House, href: '/', exact: true, keywords: 'home dashboard' },
      { label: 'Workspaces', icon: Store, href: '/workspaces', count: counts?.past_due, countLabel: 'past due' },
      { label: 'People', icon: Users, href: '/people' },
      { label: 'API keys', icon: KeyRound, href: '/keys', keywords: 'tokens' },
    ] },
    { label: 'Settings', items: [ /* Billing, Assistant, Email, Integrations */ ] },
    { items: [{ label: 'View site', icon: ExternalLink, href: '/', external: true }] },
  ]
}
```

## 2. The API layer

Files: `src/api/{types.ts,client.ts,query-keys.ts,hooks.ts}`

Keep the contract in one types file, shared with the server through a path alias when the server is in the same repo. Lists use cursor pages: `{ items, next_cursor, total }`.

```ts
// client.ts
export const http = createHttp({
  baseUrl: '/api/admin',
  mutationHeaders: { 'X-Sundial-Admin': '1' },     // CSRF: the server rejects mutations without it
  loginUrl: '/login?next=/admin',                   // a 401 sends the browser here, once
  messages: { 403: 'Only Sundial admins can do that.' },
  mock: import.meta.env.VITE_MOCK === '1' ? () => import('../mock/routes').then((m) => m.adapter) : null,
})

export const api = {
  overview: () => http.get<Overview>('/overview'),
  workspaces: (p: { status: WorkspaceFilter; q: string; cursor: string | null }) => http.get<Page<WorkspaceSummary>>(`/workspaces${qs(p)}`),
  act: (id: string, body: WorkspaceAction) => http.post<WorkspaceDetail>(`/workspaces/${enc(id)}/actions`, body),
  revokeKey: (id: string) => http.del<ApiKeySummary>(`/keys/${enc(id)}`),
}
```

Errors arrive as `{ "error": "A sentence." }` with a 4xx or 5xx status; `createHttp` turns them into `ApiError` with that sentence as the message, and the query client toasts it.

```ts
// query-keys.ts: prefixes (workspaceLists) invalidate a whole family
export const qk = {
  overview: ['overview'] as const,
  workspaceLists: ['workspaces'] as const,
  workspaces: (status: WorkspaceFilter, q: string) => ['workspaces', status, q] as const,
  workspace: (id: string) => ['workspace', id] as const,
}

// hooks.ts
export const useWorkspaces = (status: WorkspaceFilter, q: string) =>
  useCursorList({ queryKey: qk.workspaces(status, q), fetchPage: (cursor) => api.workspaces({ status, q, cursor }) })

export function useRevokeKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.revokeKey(id),
    meta: { success: 'Key revoked' },               // the toast; errors toast without any code
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.keys }),
  })
}
```

`meta: { quiet: true }` turns the automatic error toast off when the page reports the result itself (see "Check connection" in section 11).

## 3. Mock mode

File: `src/mock/{data.ts,routes.ts}`

Design against fixtures before the server exists. Routes are `"METHOD /path/:param"`; state is plain arrays, so edits stick until reload; latency is simulated.

```ts
export const adapter = createMockAdapter({
  basePath: '/api/admin',
  routes: {
    'GET /workspaces': ({ query }) => {
      const q = query.get('q') ?? ''
      const list = workspaces.filter((w) => !q || matches(q, w.id, w.name, w.owner.email))
      return paginate(list, query.get('cursor'), 25)
    },
    'GET /workspaces/:id': ({ params }) => workspaces.find((w) => w.id === params.id) ?? fail(404, `No workspace has the id ${params.id}.`),
    'POST /workspaces/:id/actions': ({ params, body }) => act(find(params.id), body as WorkspaceAction),
  },
})
```

`seeded('some-slug')` gives deterministic random numbers, so a reload shows the same fixtures. Make fixtures realistic: real-looking names, ids in the server's format, plausible money, a mix of statuses including the awkward ones (a failed payment, a retired model, a revoked key). Use `.example` domains for email addresses.

## 4. Overview

File: `src/routes/overview.tsx`

Four tiles, then the money (a figure and a 14-day chart), then a capped meter, then recent records.

```tsx
<StatGrid>
  <StatTile label="Past due" value={counts.past_due} detail="Stripe is retrying their cards"
    href="/workspaces?status=past_due" tone={counts.past_due ? 'warn' : undefined} />
  <StatTile label="On a trial" value={counts.trialing} detail={`${counts.trials_ending_7d} end this week`} href="/workspaces?status=trialing" />
  <StatTile label="Paying workspaces" value={counts.active} detail={`${money(data.mrr_usd)} a month`} />
  <StatTile label="New this week" value={counts.new_7d} detail={`${counts.total} in total`} />
</StatGrid>

<BarChart
  summary={`Payments per day from ${dayLabel(first.day)} to ${dayLabel(last.day)}, ${money(total)} in total.`}
  data={days.map((d, i) => ({
    key: d.day, label: String(Number(d.day.slice(8))), title: dayLabel(d.day),
    values: { new: d.new_usd, renewals: d.renewals_usd },
    partial: i === days.length - 1,                  // today, drawn lighter
  }))}
  series={[{ key: 'new', label: 'New subscriptions' }, { key: 'renewals', label: 'Renewals' }]}  // bottom first
  format={money}
  note="Days are UTC. Today is shown lighter because it isn’t over."
/>

<Meter value={today_usd} max={cap_usd} label={`${pct}% of today’s cap used`} />
```

Give a tile a tone only when it needs a person. Put the main action in the PageHeader only when there is something to act on ("Review past due" appears when the count is above zero).

## 5. List page

File: `src/routes/workspaces/list.tsx`

Tabs with counts, a debounced search, a table that becomes cards on phones, and Show more. The tab and the search live in the URL.

```tsx
const FILTERS = ['past_due', 'trialing', 'active', 'suspended', 'cancelled', 'all'] as const

export default function Workspaces() {
  const [params, set] = useSearchState()
  const [status, setStatus] = useSearchChoice('status', FILTERS)   // first value is the default
  const q = params.get('q') ?? ''
  const list = useWorkspaces(status, q)

  return (
    <>
      <PageHeader title="Workspaces" description="Every studio and clinic on Sundial, most recently updated first." />
      <ListToolbar>
        <FilterTabs value={status} onChange={setStatus}
          tabs={FILTERS.map((value) => ({ value, label: TABS[value].label, count: value === 'past_due' ? counts?.past_due : undefined }))} />
        <SearchField value={q} onChange={(next) => set({ q: next })} label="Search workspaces" placeholder="Search by name, id or owner" />
      </ListToolbar>
      {list.query.error && !list.query.data ? (
        <ErrorState error={list.query.error} onRetry={() => list.query.refetch()} />
      ) : list.query.isPending ? (
        <SkeletonRows rows={5} />
      ) : list.items.length === 0 ? (
        q ? <EmptyState icon={SearchX} title="No workspaces match" description={`Nothing in ${label} matches “${q}”.`} />
          : <EmptyState icon={Store} title={TABS[status].empty.title} description={TABS[status].empty.description} />
      ) : (
        <div className="flex flex-col gap-6">
          <ResponsiveTable label="Workspaces" rows={list.items} rowKey={(w) => w.id} rowHref={(w) => `/workspaces/${w.id}`}
            columns={COLUMNS} card={(w) => <Card w={w} />} />
          <ShowMore shown={list.items.length} total={list.total} hasMore={list.hasMore} loading={list.loadingMore} onMore={list.loadMore} />
        </div>
      )}
    </>
  )
}
```

Columns: the first cell is the record (name as a link, then `<Mono>{id}</Mono>` and a short description in muted text); numbers get `align: 'right'` and `tabular`; times use `<TimeAgo>`; action columns use `srHeader`. Each empty tab says what would show up there.

## 6. Detail page

File: `src/routes/workspaces/detail.tsx`

```tsx
<PageHeader back={{ href: `/workspaces?status=${w.status}`, label: 'Workspaces' }} title={w.name}>
  <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-[0.9375rem] text-muted-foreground">
    <StatusPill status={WORKSPACE_STATUS[w.status]} size="lg" pulse={false} />
    <Mono className="text-foreground">{w.id}</Mono>
    <span>Updated {timeAgo(w.updated_at)}</span>
    <div className="flex flex-wrap items-center gap-2 sm:ml-auto"><Actions w={w} /></div>
  </div>
</PageHeader>
```

Actions are dialogs. A simple yes or no is `Confirm`; anything that affects someone else is a `ReasonDialog`:

```tsx
<Confirm
  trigger={<Button variant="ghost"><RotateCw data-icon="inline-start" />Retry payment</Button>}
  title="Charge the card again now?"
  description={`Stripe tries the Visa ending 8301 for ${money(w.mrr_usd)}. If it fails, the scheduled retries carry on.`}
  confirmLabel="Retry payment"
  onConfirm={() => act.mutateAsync({ action: 'retry_payment' }).then(() => toast.success('Payment went through'))}
/>

<ReasonDialog
  trigger={<Button variant="outline">Suspend</Button>}
  title={`Suspend ${w.name}?`}
  description="Staff are signed out and the booking page stops taking appointments. Existing bookings stay in place."
  placeholder="Card declined for 21 days after the grace period ended"
  help={`Required. Emailed to ${w.owner.email}, so write it for them.`}
  confirmLabel="Suspend and send reason"
  destructive
  onSubmit={(reason) => act.mutateAsync({ action: 'suspend', reason })}
/>
```

Both stay open while the request runs and on failure, and close on success. Below the header: a notice if the record needs attention (`Note tone="warn"`, or the reason it was suspended), then Sections. Read-only facts use `Facts`/`Fact`; numbers in `Row`s; the history in a flush Section with `Timeline`:

```tsx
<Section title="History" flush>
  <Timeline events={w.events.map((e) => ({ at: e.at, title: e.message, actor: e.actor, tone: EVENT_TONE[e.kind] }))} />
</Section>
```

A 404 gets its own empty state with the id in mono and a way back; other errors get `ErrorState`.

## 7. People and roles

File: `src/routes/people.tsx`

The role is a `ChoiceSelect` in the row, with a one-line description per role in the list. It saves on change and toasts. You can't change your own role; show it as text.

```tsx
const ROLES = [
  { value: 'viewer', label: 'Viewer', description: 'Can see every workspace and setting, and change nothing' },
  { value: 'support', label: 'Support', description: 'Can extend trials, retry payments and suspend workspaces' },
  { value: 'admin', label: 'Admin', description: 'Can also change settings, keys and other people’s roles' },
]

<ChoiceSelect ariaLabel={`Role for ${person.name}`} value={person.role} options={ROLES}
  className="w-36 sm:w-32" contentClassName="w-80"
  onChange={(role) => update.mutate({ id: person.id, role }, { onSuccess: () => toast.success(`${person.name} is now a ${role}`) })} />
```

Deactivating someone is a `ReasonDialog` ("Kept on the account so other admins know why."); reactivating is a `Confirm`. People show as `PersonLine` (initials, name, email), never an invented avatar.

## 8. API keys: secret shown once

File: `src/routes/keys.tsx`

```tsx
<CreateSecretDialog
  open={params.get('new') === '1'}
  onOpenChange={(open) => set({ new: open ? '1' : null })}
  title="Create an API key"
  description="The key belongs to you. Anything holding it can do what its access allows, so give each script its own."
  namePlaceholder="Nightly export, Zapier sync"
  onCreate={(name) => create.mutateAsync({ name, access }).then((r) => r.secret)}
>
  <OptionCards label="Access" columns={2} value={access} onChange={setAccess} options={ACCESS} />
</CreateSecretDialog>
```

After `onCreate` resolves, the same dialog shows the secret in a `CopyField`, a warn note ("If you lose it, revoke it and create a new one.") and one button, "I’ve copied it". Closing it drops the secret from memory. The list shows only the prefix in mono (`sd_live_7f3a…`), who made it, and "Used 6 minutes ago" or "Never used". Revoked keys stay listed, struck through, below the active ones. `?new=1` opens the dialog, so the command menu can link straight to it.

## 9. Settings page with one Save button

Files: `src/routes/settings/{billing.tsx,assistant.tsx}`

```tsx
function AssistantForm({ settings }: { settings: Settings }) {
  const { draft, dirty, set, reset, invalid, formKey } = useSettingsDraft(settings.assistant)
  const save = useSaveSettings('Assistant settings saved')
  const problem = invalid.any ? 'Fix the highlighted numbers to save.'
    : draft.enabled && !draft.model ? 'Choose a model for reply drafts.'
    : draft.fallbacks.some((m) => !m) ? 'Choose a model for every fallback, or remove the empty one.'
    : null

  return (
    <div key={formKey} className="flex flex-col gap-10">
      <Section title="Reply drafts" description="When a client messages a studio, the assistant drafts a reply for staff to edit and send." flush>
        <Row label="Draft replies" htmlFor="assistant-enabled"
          description={draft.enabled ? 'On. Staff see a draft under every new message.' : 'Off. Staff write every reply themselves.'}>
          <Switch id="assistant-enabled" checked={draft.enabled} onCheckedChange={(enabled) => set({ enabled })} />
        </Row>
        <Block>
          <label htmlFor="assistant-model" className="text-[0.9375rem] font-medium">Model</label>
          <LivePicker id="assistant-model" value={draft.model} onChange={(model) => set({ model })}
            items={models.data?.items.map((m) => ({ id: m.id, name: m.name, meta: perMillion(m.prompt_usd_per_m), metaDetail: `${compact(m.context_length)} context` }))}
            loading={models.isPending} taken={new Set(draft.fallbacks)} label="Reply drafts model" />
        </Block>
        <Block>
          <span className="text-[0.9375rem] font-medium">Length</span>
          <OptionCards label="Reply length" value={draft.length} onChange={(length) => set({ length })} options={LENGTH} />
        </Block>
      </Section>

      <Section title="Limits" description="Days start at midnight UTC." flush>
        <Row label="Daily spending cap" htmlFor="daily-cap" description="Drafting stops for the rest of the day once OpenRouter charges reach this.">
          <NumberField id="daily-cap" value={draft.daily_cap_usd} onChange={(daily_cap_usd) => set({ daily_cap_usd })}
            onValidChange={invalid.track('daily_cap_usd')} decimals={2} max={10_000} prefix="$" />
        </Row>
      </Section>

      <StickySaveBar dirty={dirty} pending={save.isPending} problem={dirty ? problem : null} disabled={!!problem}
        onReset={reset} onSave={() => save.mutate({ ...settings, assistant: draft })} />
    </div>
  )
}
```

How it behaves:

- `useSettingsDraft` keeps local edits over the server copy. Save stays disabled until something differs, and turns off again if the person changes it back.
- A switch's description says what its current state means ("On. …" / "Off. …").
- `NumberField` takes free typing, shows invalid text in red, and only reports valid numbers. `invalid.track(key)` lets the page block saving and explain why.
- Undo resets the draft and bumps `formKey`, which remounts the form so half-typed numbers clear.
- The save mutation writes the server's answer into the cache, so the draft becomes clean on its own and the toast says it saved.
- Live lists (models, regions, plans) use `LivePicker`: name, id in mono, a figure on the right, search by name or id. A saved id the list no longer has stays selected with a warning. Repeatable rows (fallback models) are an `<ol>` of pickers with a remove button each and an "Add fallback" button under them.
- For partial updates (PATCH), send `changes()` from `useDraft`, which holds only the fields that differ.

## 10. A section with its own Save, next to an action

File: `src/routes/settings/email.tsx`

When a page mixes a form with an unrelated action (sender settings and "Send a test email"), give the form section its own `SaveBar` as its last child and keep the action in a separate Section.

```tsx
<Section title="Sending" description="Sundial sends email through Postmark. The Postmark token is on the Integrations page." flush>
  <Block>{/* Field with FieldLabel, Input, FieldDescription and FieldError */}</Block>
  <Row label="Email owners about billing" htmlFor="notify-owners" description="…"><Switch … /></Row>
  <SaveBar dirty={dirty} pending={save.isPending} disabled={fromInvalid} onReset={reset} onSave={…} />
</Section>
<Section title="Send a test email" description={`Sends a short message from ${from} to check that Postmark accepts it. Uses the saved settings.`}>
  <form …><Field>…</Field><Button type="submit" variant="outline">Send test email</Button></form>
</Section>
```

## 11. Integrations: write-only secrets

File: `src/routes/integrations.tsx`

```tsx
<SecretSection
  title="OpenRouter"
  description="Runs the models that draft replies. Models and limits are on the Assistant page."
  status={data.openrouter}                     // { configured, last4, updated_at, updated_by }
  statusWords={statusWords(data.openrouter)}   // "Set here" ok, "Environment variable" info, "Not set" warn
  where={<>Create a key at <a href="https://openrouter.ai/settings/keys">openrouter.ai/settings/keys</a>.</>}
  placeholder="sk-or-v1-…"
  onSave={(value) => save.mutateAsync(value)}
  onRemove={() => clear.mutateAsync()}
>
  <Row label="Connection" description="Asks OpenRouter whether the key works.">
    <Button variant="outline" onClick={run}>Check connection</Button>
  </Row>
</SecretSection>
```

The server never returns a secret, only `last4`. The dialog's field is `type="password"`, mono, with "Stored encrypted. Only the last four characters are ever shown again." A wrong-looking key comes back as a 400 with a sentence ("That doesn’t look like an OpenRouter key. They start with sk-or-."), the toast shows it, and the dialog stays open. `noun="webhook URL"` changes the buttons for things that aren't keys. Inside a larger settings form, use `SecretField` with `useSecret()` instead: empty means unchanged, typing replaces, Remove clears.

## 12. Tabbed settings

For an area with several small groups of settings. The tab lives in the path, so it can be linked to.

```tsx
<Route path="/settings/:tab?" component={Settings} />

const TABS = ['general', 'billing', 'email'] as const

function Settings() {
  const [tab, setTab] = usePathTab('/settings', TABS)
  return (
    <>
      <PageHeader title="Settings" description="…" />
      <Tabs value={tab} onValueChange={(v) => setTab(v as (typeof TABS)[number])} className="gap-8">
        <TabsList className="max-w-full overflow-x-auto overflow-y-hidden">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
        </TabsList>
        <TabsContent value="general"><QueryState query={settings}>{(s) => <GeneralSection settings={s} />}</QueryState></TabsContent>
        {/* … */}
      </Tabs>
    </>
  )
}
```

With tabs, give each Section its own `SaveBar` (section 10), since switching tabs unmounts the others. Separate pages in a "Settings" nav group, as in the demo, suit areas where each page has enough for a sticky Save.

## 13. Command menu

The menu lists every nav item under "Go to", your `actions` under "Do something", the theme options under "Appearance", and results from `sources`.

```tsx
const workspaceSearch: CommandSource = {
  id: 'workspaces',
  group: 'Workspaces',
  search: async (q) => {
    const page = await api.workspaces({ status: 'all', q, cursor: null, limit: 6 })
    return page.items.map((w) => ({
      id: `ws-${w.id}`, label: w.name, icon: Store, href: `/workspaces/${w.id}`,
      hint: `${w.id}, ${WORKSPACE_STATUS[w.status].label.toLowerCase()}`, monoHint: true,
    }))
  },
}

commands={{
  placeholder: 'Jump to a page, or find a workspace by name or id',
  actions: [
    { id: 'past-due', label: 'Review past-due workspaces', icon: Store, href: '/workspaces?status=past_due' },
    { id: 'new-key', label: 'Create API key', icon: KeyRound, href: '/keys?new=1' },
  ],
  sources: [workspaceSearch],
}}
```

Add `keywords` to nav items and actions so people find them by the words they think in ("tokens" finds API keys). If ids have a printed form (`BK-20418`), strip it in `search` before calling the API. `useAdminShell().openCommand()` opens the menu from anywhere.

## 14. Loading, empty and error

File: `src/routes/states.tsx` (the demo's States page shows all of them)

```tsx
<QueryState query={settings} loading={<SkeletonRows rows={5} />}>
  {(data) => <BillingForm settings={data} />}
</QueryState>
```

`QueryState` shows the data if there is any (even during a refetch), else the error with Try again, else the skeleton. Write list pages out by hand as in section 5 when the empty and search-empty states differ. `EmptyState` always gets a title that says what is missing and a description that says how it gets filled; add an action when there is a next step.

## 15. Words

File: `src/lib/words.ts`

One file holds the vocabulary: status labels and tones, plan names, role descriptions, option labels and their descriptions.

```ts
export const WORKSPACE_STATUS: Record<WorkspaceStatus, StatusWords> = {
  trialing: { label: 'Trial', tone: 'info' },
  active: { label: 'Active', tone: 'ok' },
  past_due: { label: 'Past due', tone: 'warn' },
  suspended: { label: 'Suspended', tone: 'bad' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}
```

Pages import from it, so a status is called the same thing in the table, the chip, the tab, the command menu hint and the toast.
