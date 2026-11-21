// The UI's vocabulary in one place: status labels and tones, plan names, role descriptions and
// option wording. Pages import from here so the same thing is always called the same name.
import type { StatusWords, Tone } from 'admin-kit'
import type { Invoice, Plan, Settings, StaffRole, WorkspaceEvent, WorkspaceStatus } from '@/api/types'

export const PRODUCT = 'Sundial'

export const WORKSPACE_STATUS: Record<WorkspaceStatus, StatusWords> = {
  trialing: { label: 'Trial', tone: 'info' },
  active: { label: 'Active', tone: 'ok' },
  past_due: { label: 'Past due', tone: 'warn' },
  suspended: { label: 'Suspended', tone: 'bad' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
}

export const INVOICE_STATUS: Record<Invoice['status'], StatusWords> = {
  paid: { label: 'Paid', tone: 'ok' },
  open: { label: 'Open', tone: 'neutral' },
  failed: { label: 'Failed', tone: 'bad' },
  refunded: { label: 'Refunded', tone: 'neutral' },
}

export const PLANS: Record<Plan, { label: string; price: number; seats: number }> = {
  starter: { label: 'Starter', price: 19, seats: 2 },
  team: { label: 'Team', price: 49, seats: 5 },
  studio: { label: 'Studio', price: 129, seats: 15 },
}

export const ROLES: { value: StaffRole; label: string; description: string }[] = [
  { value: 'viewer', label: 'Viewer', description: 'Can see every workspace and setting, and change nothing' },
  { value: 'support', label: 'Support', description: 'Can extend trials, retry payments and suspend workspaces' },
  { value: 'admin', label: 'Admin', description: 'Can also change settings, keys and other people’s roles' },
]

export const roleLabel = (r: StaffRole) => ROLES.find((x) => x.value === r)?.label ?? r

export const EVENT_TONE: Record<WorkspaceEvent['kind'], Tone> = {
  billing: 'ok',
  plan: 'info',
  admin: 'warn',
  error: 'bad',
  note: 'neutral',
}

export const PRORATION: { value: Settings['billing']['proration']; label: string; description: string }[] = [
  { value: 'now', label: 'Charge the difference now', description: 'Upgrades are billed the same day. Downgrades become a credit.' },
  { value: 'next_invoice', label: 'Add it to the next invoice', description: 'The difference shows up as a line on the next monthly invoice.' },
  { value: 'none', label: 'Wait for renewal', description: 'The new price starts at the next billing date. Nothing is prorated.' },
]

export const LENGTH: { value: Settings['assistant']['length']; label: string; description: string }[] = [
  { value: 'short', label: 'Short', description: 'Two or three sentences. Cheapest.' },
  { value: 'medium', label: 'Medium', description: 'A full reply with the booking details.' },
  { value: 'detailed', label: 'Detailed', description: 'Covers every question in the message. Costs the most.' },
]

