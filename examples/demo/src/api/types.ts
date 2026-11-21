// The contract between Sundial Admin and its API. In a real project this file is shared with the
// server (import it through a path alias, don't copy it). Times are epoch milliseconds; money is USD.
import type { Page, SecretStatus } from 'admin-kit'

export type { Page }

export type StaffRole = 'viewer' | 'support' | 'admin'

export interface Me {
  id: string
  name: string
  email: string
  role: StaffRole
}

export type Plan = 'starter' | 'team' | 'studio'
export type WorkspaceStatus = 'trialing' | 'active' | 'past_due' | 'suspended' | 'cancelled'

export interface Owner {
  name: string
  email: string
}

/** One customer: a studio or clinic that books appointments through Sundial. */
export interface WorkspaceSummary {
  id: string
  name: string
  slug: string
  plan: Plan
  status: WorkspaceStatus
  owner: Owner
  seats: number
  mrr_usd: number
  region: string
  created_at: number
  updated_at: number
  trial_ends_at: number | null
}

export interface Invoice {
  id: string
  amount_usd: number
  status: 'paid' | 'open' | 'failed' | 'refunded'
  issued_at: number
}

export interface WorkspaceEvent {
  at: number
  kind: 'billing' | 'plan' | 'admin' | 'error' | 'note'
  message: string
  actor: string
}

export interface WorkspaceDetail extends WorkspaceSummary {
  billing_email: string
  card: { brand: string; last4: string; exp: string } | null
  locations: number
  seats_used: number
  bookings_30d: number
  drafts_30d: number
  status_reason: string | null
  next_retry_at: number | null
  invoices: Invoice[]
  events: WorkspaceEvent[]
}

/** Admin actions on a workspace. Suspend and refund need a reason, which is emailed to the owner. */
export type WorkspaceAction =
  | { action: 'extend_trial'; days: number }
  | { action: 'retry_payment' }
  | { action: 'suspend'; reason: string }
  | { action: 'restore' }
  | { action: 'refund'; invoice_id: string; reason: string }

export interface RevenueDay {
  /** UTC day, such as 2026-11-14. */
  day: string
  new_usd: number
  renewals_usd: number
}

export interface Overview {
  counts: {
    past_due: number
    trialing: number
    trials_ending_7d: number
    active: number
    suspended: number
    new_7d: number
    total: number
  }
  mrr_usd: number
  today: { collected_usd: number; payments: number; failed: number }
  revenue: RevenueDay[]
  assistant: { today_usd: number; cap_usd: number; drafts_today: number }
  recent: WorkspaceSummary[]
}

export interface StaffMember {
  id: string
  name: string
  email: string
  role: StaffRole
  active: boolean
  deactivated_reason: string | null
  two_factor: boolean
  last_seen_at: number | null
  created_at: number
}

export type StaffUpdate = { role: StaffRole } | { active: false; reason: string } | { active: true }

export interface ApiKeySummary {
  id: string
  name: string
  /** The first characters of the secret, safe to show: "sd_live_7f3a". */
  prefix: string
  access: 'read' | 'full'
  created_by: { name: string; email: string }
  created_at: number
  last_used_at: number | null
  revoked_at: number | null
}

export interface CreateKeyRequest {
  name: string
  access: 'read' | 'full'
}

/** `secret` is in this response only. The API never returns it again. */
export interface CreateKeyResponse {
  key: ApiKeySummary
  secret: string
}

export interface Settings {
  billing: {
    trial_days: number
    card_at_signup: boolean
    retry_attempts: number
    grace_days: number
    suspend_after_grace: boolean
    proration: 'now' | 'next_invoice' | 'none'
    send_receipts: boolean
  }
  assistant: {
    enabled: boolean
    model: string
    fallbacks: string[]
    length: 'short' | 'medium' | 'detailed'
    daily_cap_usd: number
    drafts_per_workspace: number
  }
  email: {
    from: string
    notify_owners: boolean
    weekly_digest: boolean
  }
}

export interface ModelOption {
  id: string
  name: string
  prompt_usd_per_m: number
  context_length: number
}

export interface ModelList {
  items: ModelOption[]
  fetched_at: number
}

export type SecretName = 'stripe' | 'postmark' | 'openrouter' | 'slack'

export interface IntegrationStatus extends SecretStatus {
  /** Where the key comes from: saved here, a server environment variable, or nowhere. */
  source: 'portal' | 'environment' | 'none'
}

export type Integrations = Record<SecretName, IntegrationStatus>

export interface ConnectionCheck {
  ok: boolean
  label?: string
  usage_usd?: number
  limit_usd?: number | null
  error?: string
}
