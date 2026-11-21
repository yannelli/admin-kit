// The demo's stand-in for /api/admin. State lives for the page's lifetime, so suspensions, role
// changes, new keys and saved settings stick until reload.
import { createMockAdapter, DAY, fail, HOUR, matches, MIN, paginate, seeded } from 'admin-kit'
import type {
  ApiKeySummary,
  CreateKeyRequest,
  Integrations,
  Invoice,
  Overview,
  RevenueDay,
  SecretName,
  Settings,
  StaffMember,
  StaffUpdate,
  WorkspaceAction,
  WorkspaceDetail,
  WorkspaceEvent,
  WorkspaceSummary,
} from '@/api/types'
import { DEFAULT_SETTINGS, KEYS, ME, MODELS, mrrFor, NOW, PLAN_PRICE, PLAN_SEATS, STAFF, WORKSPACE_SEEDS, type WorkspaceSeed } from './data'

const round2 = (n: number) => Math.round(n * 100) / 100
const money = (n: number) => `$${n.toFixed(2)}`
const CARDS = ['Visa', 'Mastercard', 'Amex', 'Visa', 'Visa', 'Mastercard']

const SUSPEND_REASONS: Record<string, string> = {
  'harbourside-osteopathy': 'Three chargebacks in October. Suspended until the owner replies to the dispute emails.',
  'rookery-bike-fitting': 'Card declined for 21 days after the grace period ended.',
  'northgate-reformer-studio': 'The owner asked us to pause the account while they move premises.',
}

const CANCEL_REASONS = ['Closing the studio at the end of the season.', 'Moving to a booking tool their franchise uses.', 'Too expensive for one instructor.', 'Merged with another practice.']

/** Months billed so far: the first invoice is issued when the 14-day trial ends. */
const monthsBilled = (s: WorkspaceSeed) => Math.max(0, Math.floor((Math.min(NOW, s.status === 'suspended' || s.status === 'cancelled' ? s.updatedAt : NOW) - s.createdAt - 14 * DAY) / (30 * DAY)) + 1)

/** The last six invoices, newest first. Suspended and cancelled workspaces stop being billed. */
function invoicesFor(s: WorkspaceSeed, mrr: number): Invoice[] {
  if (s.status === 'trialing') return []
  const stop = s.status === 'suspended' || s.status === 'cancelled' ? s.updatedAt : NOW
  const list: Invoice[] = []
  for (let m = 0; list.length < Math.min(6, monthsBilled(s)); m++) {
    const issued = NOW - (m * 30 + 2) * DAY - 9 * HOUR
    if (issued > stop) continue
    const failed = list.length === 0 && (s.status === 'past_due' || s.slug === 'rookery-bike-fitting')
    list.push({
      id: `SD-${s.id.slice(3, 7).toUpperCase()}-${String(monthsBilled(s) - list.length).padStart(4, '0')}`,
      amount_usd: mrr,
      status: failed ? 'failed' : 'paid',
      issued_at: issued,
    })
  }
  return list
}

function eventsFor(s: WorkspaceSeed, invoices: Invoice[], trialEnds: number | null, card: WorkspaceDetail['card']): WorkspaceEvent[] {
  const r = seeded(`${s.slug}-events`)
  const owner = s.owner.name
  const events: WorkspaceEvent[] = [
    { at: s.createdAt, kind: 'note', message: `Workspace created from the ${r() > 0.5 ? 'website' : 'mobile app'}`, actor: owner },
    { at: s.createdAt + 2 * MIN, kind: 'plan', message: `Trial started on ${s.plan === 'studio' ? 'Studio' : 'Team'}`, actor: 'Sundial' },
  ]
  if (s.status !== 'trialing') {
    if (card) events.push({ at: s.createdAt + 12 * DAY, kind: 'billing', message: `Added ${/^[AEIOU]/.test(card.brand) ? 'an' : 'a'} ${card.brand} card ending ${card.last4}`, actor: owner })
    events.push({
      at: s.createdAt + 14 * DAY,
      kind: 'plan',
      message: `Subscribed to ${s.plan[0].toUpperCase()}${s.plan.slice(1)} at ${money(PLAN_PRICE[s.plan])} a month`,
      actor: owner,
    })
    if (s.extraSeats) events.push({ at: s.createdAt + 40 * DAY, kind: 'plan', message: `Added ${s.extraSeats} staff ${s.extraSeats === 1 ? 'seat' : 'seats'}`, actor: owner })
    const earlier = monthsBilled(s) - invoices.length
    if (earlier > 0 && invoices.length) {
      events.push({ at: invoices[invoices.length - 1].issued_at - 30 * DAY + 4 * MIN, kind: 'billing', message: `${earlier} earlier ${earlier === 1 ? 'payment' : 'payments'} succeeded`, actor: 'Stripe' })
    }
    for (const inv of [...invoices].reverse()) {
      if (inv.status === 'paid') events.push({ at: inv.issued_at + 4 * MIN, kind: 'billing', message: `Payment of ${money(inv.amount_usd)} succeeded`, actor: 'Stripe' })
      if (inv.status === 'failed') {
        events.push({ at: inv.issued_at + 4 * MIN, kind: 'error', message: `Payment of ${money(inv.amount_usd)} failed. The bank declined the card.`, actor: 'Stripe' })
        events.push({ at: inv.issued_at + 6 * MIN, kind: 'note', message: 'Emailed the owner about the failed payment', actor: 'Sundial' })
      }
    }
  } else if (trialEnds) {
    events.push({ at: s.createdAt + 3 * HOUR, kind: 'note', message: `Invited ${1 + Math.floor(r() * 3)} staff members`, actor: owner })
  }
  if (s.status === 'past_due') {
    events.push({ at: s.updatedAt, kind: 'error', message: `Retry 1 of 3 failed. Card declined (insufficient funds).`, actor: 'Stripe' })
  }
  if (s.status === 'suspended') {
    events.push({ at: s.updatedAt, kind: 'admin', message: `Suspended. Reason sent to the owner: ${SUSPEND_REASONS[s.slug] ?? 'Unpaid invoices.'}`, actor: '@tomasz' })
  }
  if (s.status === 'cancelled') {
    events.push({ at: s.updatedAt, kind: 'plan', message: `Cancelled the subscription. Reason given: ${CANCEL_REASONS[Math.floor(r() * CANCEL_REASONS.length)]}`, actor: owner })
  }
  return events.sort((a, b) => a.at - b.at)
}

function build(s: WorkspaceSeed): WorkspaceDetail {
  const r = s.rand
  const mrr = s.status === 'active' || s.status === 'past_due' ? mrrFor(s.plan, s.extraSeats) : 0
  const seats = PLAN_SEATS[s.plan] + s.extraSeats
  const trialEnds = s.status === 'trialing' ? s.createdAt + 14 * DAY : null
  const invoices = invoicesFor(s, mrrFor(s.plan, s.extraSeats))
  const card = s.status === 'trialing' && r() > 0.4 ? null : { brand: CARDS[Math.floor(r() * CARDS.length)], last4: String(1000 + Math.floor(r() * 9000)), exp: `${String(1 + Math.floor(r() * 12)).padStart(2, '0')}/${27 + Math.floor(r() * 3)}` }
  const live = s.status === 'active' || s.status === 'past_due' || s.status === 'trialing'
  return {
    id: s.id,
    name: s.name,
    slug: s.slug,
    plan: s.plan,
    status: s.status,
    owner: s.owner,
    seats,
    mrr_usd: mrr,
    region: s.region,
    created_at: s.createdAt,
    updated_at: s.updatedAt,
    trial_ends_at: trialEnds,
    billing_email: r() > 0.6 ? `accounts@${s.owner.email.split('@')[1]}` : s.owner.email,
    card,
    locations: s.plan === 'studio' ? 1 + Math.floor(r() * 4) : 1,
    seats_used: Math.max(1, seats - Math.floor(r() * 3)),
    bookings_30d: live ? Math.round((s.plan === 'studio' ? 900 : s.plan === 'team' ? 320 : 90) * (0.6 + r() * 0.8)) : 0,
    drafts_30d: live ? Math.round(r() * (s.plan === 'starter' ? 40 : 260)) : 0,
    status_reason: s.status === 'suspended' ? (SUSPEND_REASONS[s.slug] ?? 'Unpaid invoices.') : null,
    next_retry_at: s.status === 'past_due' ? NOW + (1 + Math.floor(r() * 3)) * DAY : null,
    invoices,
    events: eventsFor(s, invoices, trialEnds, card),
  }
}

const workspaces: WorkspaceDetail[] = WORKSPACE_SEEDS.map(build)
let settings: Settings = structuredClone(DEFAULT_SETTINGS)
const staff: StaffMember[] = structuredClone(STAFF)
const keys: ApiKeySummary[] = structuredClone(KEYS)

const integrations: Integrations = {
  stripe: { configured: true, source: 'environment', last4: 'q8Rz', updated_at: null, updated_by: null },
  postmark: { configured: true, source: 'portal', last4: '3e1c', updated_at: NOW - 41 * DAY, updated_by: 'tomasz' },
  openrouter: { configured: true, source: 'portal', last4: 'a7F2', updated_at: NOW - 9 * DAY, updated_by: 'maren' },
  slack: { configured: false, source: 'none', last4: null, updated_at: null, updated_by: null },
}

const summary = (w: WorkspaceDetail): WorkspaceSummary => ({
  id: w.id,
  name: w.name,
  slug: w.slug,
  plan: w.plan,
  status: w.status,
  owner: w.owner,
  seats: w.seats,
  mrr_usd: w.mrr_usd,
  region: w.region,
  created_at: w.created_at,
  updated_at: w.updated_at,
  trial_ends_at: w.trial_ends_at,
})

const utcDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

function revenue(days: number): RevenueDay[] {
  return Array.from({ length: days }, (_, i) => {
    const at = NOW - (days - 1 - i) * DAY
    const r = seeded(utcDay(at))
    const weekend = [0, 6].includes(new Date(at).getUTCDay())
    const today = i === days - 1
    const part = today ? new Date(NOW).getUTCHours() / 24 : 1
    return {
      day: utcDay(at),
      new_usd: round2((weekend ? 40 : 120) * r() * 2 * part),
      renewals_usd: round2((weekend ? 180 : 420 + r() * 380) * part),
    }
  })
}

function overview(): Overview {
  const count = (s: WorkspaceSummary['status']) => workspaces.filter((w) => w.status === s).length
  const days = revenue(14)
  const today = days[days.length - 1]
  return {
    counts: {
      past_due: count('past_due'),
      trialing: count('trialing'),
      trials_ending_7d: workspaces.filter((w) => w.trial_ends_at && w.trial_ends_at - NOW < 7 * DAY).length,
      active: count('active'),
      suspended: count('suspended'),
      new_7d: workspaces.filter((w) => NOW - w.created_at < 7 * DAY).length,
      total: workspaces.length,
    },
    mrr_usd: workspaces.reduce((sum, w) => sum + (w.status === 'active' || w.status === 'past_due' ? w.mrr_usd : 0), 0),
    today: { collected_usd: round2(today.new_usd + today.renewals_usd), payments: 23, failed: 2 },
    revenue: days,
    assistant: { today_usd: 6.84, cap_usd: settings.assistant.daily_cap_usd, drafts_today: 1312 },
    recent: [...workspaces].sort((a, b) => b.updated_at - a.updated_at).slice(0, 6).map(summary),
  }
}

function find(id: string) {
  return workspaces.find((w) => w.id === id) ?? fail(404, `No workspace has the id ${id}.`)
}

const log = (w: WorkspaceDetail, kind: WorkspaceEvent['kind'], message: string) => {
  w.updated_at = Date.now()
  w.events = [...w.events, { at: w.updated_at, kind, message, actor: '@maren' }]
}

function act(w: WorkspaceDetail, body: WorkspaceAction): WorkspaceDetail {
  switch (body.action) {
    case 'extend_trial':
      if (w.status !== 'trialing' || !w.trial_ends_at) fail(409, 'Only workspaces on a trial can have it extended.')
      w.trial_ends_at += body.days * DAY
      log(w, 'admin', `Extended the trial by ${body.days} days`)
      break
    case 'retry_payment': {
      if (w.status !== 'past_due') fail(409, 'There is no failed payment to retry.')
      const invoice = w.invoices.find((i) => i.status === 'failed')
      if (invoice) invoice.status = 'paid'
      w.status = 'active'
      w.next_retry_at = null
      log(w, 'billing', `Retried the payment. ${money(invoice?.amount_usd ?? w.mrr_usd)} succeeded.`)
      break
    }
    case 'suspend':
      if (!body.reason.trim()) fail(400, 'Give a reason. It is sent to the owner.')
      w.status = 'suspended'
      w.status_reason = body.reason.trim()
      log(w, 'admin', `Suspended. Reason sent to the owner: ${body.reason.trim()}`)
      break
    case 'restore':
      w.status = 'active'
      w.status_reason = null
      log(w, 'admin', 'Restored. Bookings are open again.')
      break
    case 'refund': {
      const invoice = w.invoices.find((i) => i.id === body.invoice_id) ?? fail(404, 'No such invoice.')
      if (!body.reason.trim()) fail(400, 'Give a reason for the refund.')
      invoice.status = 'refunded'
      log(w, 'billing', `Refunded ${money(invoice.amount_usd)} for ${invoice.id}. Reason: ${body.reason.trim()}`)
      break
    }
  }
  return w
}

function updateStaff(id: string, body: StaffUpdate): StaffMember {
  const person = staff.find((p) => p.id === id) ?? fail(404, 'No such person.')
  if (id === ME.id) fail(409, 'You can’t change your own access. Ask another admin.')
  if ('role' in body) person.role = body.role
  else if (body.active === false) {
    if (!body.reason.trim()) fail(400, 'Give a reason for deactivating them.')
    person.active = false
    person.deactivated_reason = body.reason.trim()
  } else {
    person.active = true
    person.deactivated_reason = null
  }
  return person
}

function createKey(body: CreateKeyRequest) {
  const name = body.name.trim()
  if (!name) fail(400, 'Give the key a name.')
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('')
  const secret = `sd_live_${hex}`
  const key: ApiKeySummary = {
    id: `key_${hex.slice(0, 8)}`,
    name,
    prefix: secret.slice(0, 12),
    access: body.access,
    created_by: { name: ME.name, email: ME.email },
    created_at: Date.now(),
    last_used_at: null,
    revoked_at: null,
  }
  keys.unshift(key)
  return { key, secret }
}

const KEY_SHAPES: Record<SecretName, { test: RegExp; message: string }> = {
  stripe: { test: /^(sk|rk)_(live|test)_/, message: 'That doesn’t look like a Stripe secret key. They start with sk_live_ or rk_live_.' },
  postmark: { test: /^[0-9a-f-]{20,}$/i, message: 'That doesn’t look like a Postmark server token.' },
  openrouter: { test: /^sk-or-/, message: 'That doesn’t look like an OpenRouter key. They start with sk-or-.' },
  slack: { test: /^https:\/\/hooks\.slack\.com\//, message: 'That doesn’t look like a Slack webhook URL.' },
}

export const adapter = createMockAdapter({
  basePath: '/api/admin',
  routes: {
    'GET /me': () => ME,
    'GET /overview': overview,
    'GET /workspaces': ({ query }) => {
      const status = query.get('status') ?? 'all'
      const q = query.get('q')?.trim() ?? ''
      const list = workspaces
        .filter((w) => status === 'all' || w.status === status)
        .filter((w) => !q || w.id === q || matches(q, w.id, w.name, w.slug, w.owner.name, w.owner.email))
        .sort((a, b) => b.updated_at - a.updated_at)
        .map(summary)
      return paginate(list, query.get('cursor'), Number(query.get('limit') ?? 25))
    },
    'GET /workspaces/:id': ({ params }) => find(params.id),
    'POST /workspaces/:id/actions': ({ params, body }) => act(find(params.id), body as WorkspaceAction),

    'GET /staff': ({ query }) => {
      const q = query.get('q')?.trim() ?? ''
      return paginate(
        staff.filter((p) => !q || matches(q, p.name, p.email, p.role)),
        query.get('cursor'),
      )
    },
    'POST /staff': ({ body }) => {
      const { email, role } = body as { email: string; role: StaffMember['role'] }
      if (staff.some((p) => p.email === email)) fail(409, `${email} already has an account.`)
      const person: StaffMember = {
        id: `stf_${Math.random().toString(36).slice(2, 12)}`,
        name: email.split('@')[0],
        email,
        role,
        active: true,
        deactivated_reason: null,
        two_factor: false,
        last_seen_at: null,
        created_at: Date.now(),
      }
      staff.push(person)
      return person
    },
    'PATCH /staff/:id': ({ params, body }) => updateStaff(params.id, body as StaffUpdate),

    'GET /keys': () => ({ items: keys }),
    'POST /keys': ({ body }) => createKey(body as CreateKeyRequest),
    'DELETE /keys/:id': ({ params }) => {
      const key = keys.find((k) => k.id === params.id) ?? fail(404, 'No such key.')
      key.revoked_at = Date.now()
      return key
    },

    'GET /settings': () => settings,
    'PUT /settings': ({ body }) => {
      const next = body as Settings
      if (next.assistant.enabled && !next.assistant.model) fail(400, 'Choose a model for reply drafts.')
      settings = structuredClone(next)
      return settings
    },
    'GET /models': () => ({ items: MODELS, fetched_at: NOW - 17 * MIN }),
    'POST /email/test': ({ body }) => {
      const to = (body as { to?: string }).to?.trim() ?? ''
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) fail(400, 'Enter a valid email address.')
      if (to.endsWith('.invalid')) fail(502, 'Postmark refused the message: the recipient domain does not accept mail.')
      return { ok: true }
    },

    'GET /integrations': () => integrations,
    'PUT /integrations/:name': ({ params, body }) => {
      const name = params.name as SecretName
      const value = String((body as { value?: string }).value ?? '').trim()
      if (!KEY_SHAPES[name]) fail(404, 'No such integration.')
      if (!KEY_SHAPES[name].test.test(value)) fail(400, KEY_SHAPES[name].message)
      integrations[name] = { configured: true, source: 'portal', last4: value.slice(-4), updated_at: Date.now(), updated_by: 'maren' }
      return integrations[name]
    },
    'DELETE /integrations/:name': ({ params }) => {
      const name = params.name as SecretName
      integrations[name] = name === 'stripe' ? { ...integrations.stripe, source: 'environment', updated_at: null, updated_by: null } : { configured: false, source: 'none', last4: null, updated_at: null, updated_by: null }
      return integrations[name]
    },
    'POST /integrations/:name/check': ({ params }) => {
      const name = params.name as SecretName
      if (!integrations[name]?.configured) return { ok: false, error: 'No key is set.' }
      if (name === 'openrouter') return { ok: true, label: 'sundial production', usage_usd: 184.3, limit_usd: 500 }
      return { ok: true, label: name === 'stripe' ? 'Sundial Ltd (live mode)' : 'sundial-transactional' }
    },

    'GET /broken': () => fail(503, 'The reporting database is not answering. The on-call engineer has been paged.'),
  },
})
