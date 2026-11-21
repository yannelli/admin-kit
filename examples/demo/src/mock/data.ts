// Fixture data for the demo. Every studio, clinic and person here is made up, and every email
// address uses the reserved .example domain.
import { DAY, HOUR, MIN, seeded } from 'admin-kit'
import type { ApiKeySummary, Me, ModelOption, Plan, Settings, StaffMember, WorkspaceStatus } from '@/api/types'

export const NOW = Date.now()

export const ME: Me = { id: 'stf_01jf2k8q4m', name: 'Maren Okafor', email: 'maren@sundial.example', role: 'admin' }

/** name, owner, plan, status, region, age in days, extra seats */
type Seed = [string, string, Plan, WorkspaceStatus, string, number, number?]

const SEEDS: Seed[] = [
  ['Northside Physio', 'Ana Ferreira', 'team', 'past_due', 'eu-west-1', 212, 2],
  ['Bramble & Oak Pilates', 'Hattie Morgan', 'studio', 'active', 'eu-west-1', 401, 3],
  ['Clearwater Dental Care', 'Dr. Samir Haddad', 'studio', 'active', 'us-east-1', 530, 6],
  ['Hollis Street Barbers', 'Marcus Bell', 'starter', 'active', 'us-east-1', 188],
  ['Marigold Yoga Studio', 'Priya Nair', 'team', 'trialing', 'ap-southeast-2', 9],
  ['Tenpenny Tattoo', 'Jonah Reyes', 'starter', 'past_due', 'us-west-2', 302],
  ['Riverside Music School', 'Eleanor Voss', 'studio', 'active', 'eu-central-1', 640, 4],
  ['Copper Kettle Cooking Classes', 'Beatriz Lima', 'team', 'trialing', 'eu-west-1', 4],
  ['Lakeview Veterinary Clinic', 'Dr. Owen Price', 'studio', 'active', 'us-east-1', 455, 8],
  ['Atlas Climbing Gym', 'Lena Hoffmann', 'team', 'active', 'eu-central-1', 260, 1],
  ['Fernhill Counselling', 'Grace Adeyemi', 'starter', 'active', 'eu-west-1', 333],
  ['The Pressed Flower Workshop', 'Ruth Allen', 'starter', 'cancelled', 'eu-west-1', 290],
  ['Saltmarsh Sports Massage', 'Callum Reid', 'starter', 'active', 'eu-west-1', 150],
  ['Kestrel Driving School', 'Imran Shah', 'team', 'active', 'eu-west-1', 512, 2],
  ['Linden Lane Dog Grooming', 'Megan Ellis', 'starter', 'trialing', 'us-east-1', 12],
  ['Harbourside Osteopathy', 'Tom Gallagher', 'team', 'suspended', 'eu-west-1', 380],
  ['Mill Pond Pottery', 'Ines Duarte', 'starter', 'active', 'eu-west-1', 95],
  ['Brightwater Swim School', 'Kofi Mensah', 'studio', 'active', 'eu-west-1', 702, 5],
  ['Juniper Skin Clinic', 'Dr. Aiko Tanaka', 'team', 'active', 'ap-northeast-1', 241, 3],
  ['Old Forge Fitness', 'Darren Walsh', 'team', 'past_due', 'eu-west-1', 177],
  ['Calder Valley Chiropractic', 'Fiona Burke', 'team', 'active', 'eu-west-1', 366],
  ['Little Owl Tutoring', 'Nadia Rahman', 'starter', 'trialing', 'eu-west-1', 2],
  ['Redbrick Recording Studio', 'Leo Castillo', 'starter', 'active', 'us-west-2', 222],
  ['Thistle & Fern Floristry', 'Morag Campbell', 'starter', 'cancelled', 'eu-west-1', 410],
  ['Westgate Hearing Centre', 'Dr. Paul Okonkwo', 'team', 'active', 'eu-west-1', 590],
  ['Quayside Nail Bar', 'Linh Tran', 'starter', 'active', 'eu-west-1', 130],
  ['Nine Elms Boxing Club', 'Ray Doyle', 'team', 'trialing', 'eu-west-1', 6],
  ['Orchard House Speech Therapy', 'Clare Whitfield', 'team', 'active', 'eu-west-1', 455, 1],
  ['Bluebell Dance Academy', 'Sofia Marin', 'studio', 'active', 'eu-south-1', 377, 2],
  ['Stonebridge Optometry', 'Dr. Hugh Patel', 'team', 'active', 'eu-west-1', 820],
  ['Cedar Street Acupuncture', 'Wei Zhang', 'starter', 'active', 'us-west-2', 205],
  ['Moorland Riding Stables', 'Harriet Lowe', 'team', 'cancelled', 'eu-west-1', 515],
  ['Penrose Piano Lessons', 'Miriam Cohen', 'starter', 'active', 'us-east-1', 160],
  ['Wildflower Doula Collective', 'Esme Hart', 'team', 'trialing', 'us-west-2', 11],
  ['Tidewater Kayak Tours', 'Sam Kealoha', 'team', 'active', 'us-west-2', 288],
  ['Granary Barre Studio', 'Chloe Dubois', 'team', 'active', 'eu-west-3', 199, 2],
  ['Silverbirch Podiatry', 'Rhys Evans', 'starter', 'active', 'eu-west-1', 433],
  ['The Cutting Room Salon', 'Jade Okoro', 'team', 'active', 'eu-west-1', 92, 4],
  ['Larkspur Art School', 'Anouk de Vries', 'team', 'trialing', 'eu-central-1', 13],
  ['Ashgrove Family Practice', 'Dr. Mei Lin', 'studio', 'active', 'us-east-1', 690, 9],
  ['Rookery Bike Fitting', 'Pete Harland', 'starter', 'suspended', 'eu-west-1', 240],
  ['Seabrook Language School', 'Lucia Romero', 'team', 'active', 'eu-south-2', 350, 3],
  ['Highfield Tennis Coaching', 'Ben Archer', 'starter', 'active', 'eu-west-1', 61],
  ['Elmstead Pet Hydrotherapy', 'Kate Mulligan', 'starter', 'cancelled', 'eu-west-1', 140],
  ['Corner Table Wine Tasting', 'Giulia Ferri', 'starter', 'active', 'eu-west-1', 75],
  ['Blue Door Escape Rooms', 'Aaron Fitch', 'team', 'active', 'us-east-1', 312, 1],
  ['Meadowsweet Massage', 'Hana Novak', 'starter', 'trialing', 'eu-central-1', 3],
  ['Ironbridge Personal Training', 'Kyle Bennett', 'team', 'past_due', 'eu-west-1', 410],
  ['Hazel Grove Physiotherapy', 'Joanna Price', 'team', 'active', 'eu-west-1', 268],
  ['Kingfisher Photography Studio', 'Arjun Mehta', 'starter', 'active', 'ap-south-1', 119],
  ['Gable End Guitar School', 'Niall Byrne', 'starter', 'active', 'eu-west-1', 233],
  ['Westbrook Sleep Clinic', 'Dr. Ruth Asante', 'studio', 'trialing', 'us-east-1', 8],
  ['Union Street Physiotherapy', 'Mark Tierney', 'team', 'active', 'eu-west-1', 486, 2],
  ['Sorrel Kitchen Supper Club', 'Freya Lund', 'starter', 'cancelled', 'eu-north-1', 205],
  ['Paper Lantern Calligraphy', 'Yuki Mori', 'starter', 'active', 'ap-northeast-1', 87],
  ['Driftwood Surf School', 'Tane Walker', 'team', 'active', 'ap-southeast-2', 301, 2],
  ['Bellwether Coaching', 'Olivia Grant', 'starter', 'trialing', 'us-east-1', 1],
  ['Fennel & Rye Baking School', 'Hamish Ross', 'team', 'active', 'eu-west-1', 171],
  ['Haven Fertility Clinic', 'Dr. Leila Karimi', 'studio', 'active', 'eu-west-1', 760, 11],
  ['Lantern Hill Music Therapy', 'Noor Siddiqui', 'starter', 'active', 'eu-west-1', 54],
  ['Northgate Reformer Studio', 'Bella Russo', 'team', 'suspended', 'eu-west-1', 199],
  ['Two Rivers Rowing Club', 'George Kirby', 'team', 'cancelled', 'eu-west-1', 620],
  ['Greenwood Allergy Clinic', 'Dr. Femi Ade', 'team', 'active', 'eu-west-1', 344, 1],
  ['Pebblestone Childminding', 'Laura Quinn', 'starter', 'trialing', 'eu-west-1', 5],
]

export const PLAN_PRICE: Record<Plan, number> = { starter: 19, team: 49, studio: 129 }
export const PLAN_SEATS: Record<Plan, number> = { starter: 2, team: 5, studio: 15 }
const SEAT_PRICE = 9

const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const ID_CHARS = '0123456789abcdefghjkmnpqrstvwxyz'
const idFor = (prefix: string, seed: string, length = 10) => {
  const r = seeded(seed)
  return `${prefix}_${Array.from({ length }, () => ID_CHARS[Math.floor(r() * ID_CHARS.length)]).join('')}`
}
const emailFor = (owner: string, slug: string) => {
  const first = owner.replace(/^Dr\. /, '').split(' ')[0].toLowerCase()
  const words = slug.split('-').filter((w) => !['the', 'and', 'of'].includes(w))
  return `${first}@${words.slice(0, 2).join('')}.example`
}

export interface WorkspaceSeed {
  id: string
  name: string
  slug: string
  owner: { name: string; email: string }
  plan: Plan
  status: WorkspaceStatus
  region: string
  createdAt: number
  updatedAt: number
  extraSeats: number
  rand: () => number
}

export const WORKSPACE_SEEDS: WorkspaceSeed[] = SEEDS.map(([name, owner, plan, status, region, age, extra = 0], i) => {
  const slug = slugify(name)
  const rand = seeded(slug)
  // A spread of recent activity: the first few changed in the last hours, the rest over the month.
  const updatedAgo = i < 6 ? (i + 1) * 37 * MIN + rand() * 20 * MIN : rand() * 28 * DAY + HOUR
  return {
    id: idFor('ws', slug),
    name,
    slug,
    owner: { name: owner, email: emailFor(owner, slug) },
    plan,
    status,
    region,
    createdAt: NOW - age * DAY - Math.floor(rand() * 20) * HOUR,
    updatedAt: NOW - Math.min(updatedAgo, age * DAY),
    extraSeats: extra,
    rand,
  }
})

export const mrrFor = (plan: Plan, extraSeats: number) => PLAN_PRICE[plan] + extraSeats * SEAT_PRICE

const staff = (id: string, name: string, email: string, role: StaffMember['role'], days: number, extra: Partial<StaffMember> = {}): StaffMember => ({
  id,
  name,
  email,
  role,
  active: true,
  deactivated_reason: null,
  two_factor: true,
  last_seen_at: NOW - 3 * HOUR,
  created_at: NOW - days * DAY,
  ...extra,
})

export const STAFF: StaffMember[] = [
  staff(ME.id, ME.name, ME.email, 'admin', 640, { last_seen_at: NOW - 2 * MIN }),
  staff('stf_01jf3m2x9p', 'Tomasz Wiśniewski', 'tomasz@sundial.example', 'admin', 610, { last_seen_at: NOW - 5 * HOUR }),
  staff('stf_01jf4r7c1d', 'Priya Raman', 'priya@sundial.example', 'support', 402, { last_seen_at: NOW - 18 * MIN }),
  staff('stf_01jf5t3v8k', 'Dele Adeyemi', 'dele@sundial.example', 'support', 360, { last_seen_at: NOW - 26 * HOUR }),
  staff('stf_01jf6w9b2n', 'Hannah Lindqvist', 'hannah@sundial.example', 'support', 211, { last_seen_at: NOW - 3 * DAY }),
  staff('stf_01jf7y4e6q', 'Kenji Morita', 'kenji@sundial.example', 'viewer', 150, { two_factor: false, last_seen_at: NOW - 9 * DAY }),
  staff('stf_01jf8z1h3s', 'Sofia Esposito', 'sofia@sundial.example', 'support', 520, {
    active: false,
    deactivated_reason: 'Left the company on Oct 31. Handover notes are in the support drive.',
    last_seen_at: NOW - 21 * DAY,
  }),
  staff('stf_01jf9a5j7t', 'Rafael Duarte', 'rafael@sundial.example', 'viewer', 44, { last_seen_at: NOW - 2 * DAY }),
  staff('stf_01jfab8m4v', 'Aoife Brennan', 'aoife@sundial.example', 'support', 12, { two_factor: false, last_seen_at: null }),
]

const by = (name: string, email: string) => ({ name, email })
const MAREN = by(ME.name, ME.email)
const TOMASZ = by('Tomasz Wiśniewski', 'tomasz@sundial.example')
const PRIYA = by('Priya Raman', 'priya@sundial.example')

export const KEYS: ApiKeySummary[] = [
  { id: 'key_01jg2a7k', name: 'Data warehouse loader', prefix: 'sd_live_7f3a', access: 'read', created_by: TOMASZ, created_at: NOW - 210 * DAY, last_used_at: NOW - 41 * MIN, revoked_at: null },
  { id: 'key_01jg3c2m', name: 'Zapier sync', prefix: 'sd_live_c41e', access: 'full', created_by: MAREN, created_at: NOW - 160 * DAY, last_used_at: NOW - 6 * MIN, revoked_at: null },
  { id: 'key_01jg4e9p', name: 'Status page checks', prefix: 'sd_live_09bd', access: 'read', created_by: TOMASZ, created_at: NOW - 98 * DAY, last_used_at: NOW - 1 * MIN, revoked_at: null },
  { id: 'key_01jg5g1r', name: 'Finance month-end export', prefix: 'sd_live_e85c', access: 'read', created_by: TOMASZ, created_at: NOW - 64 * DAY, last_used_at: NOW - 19 * DAY, revoked_at: null },
  { id: 'key_01jg6j4t', name: 'Support macros', prefix: 'sd_live_2a90', access: 'full', created_by: PRIYA, created_at: NOW - 30 * DAY, last_used_at: null, revoked_at: null },
  { id: 'key_01jg7l6w', name: 'Migration script', prefix: 'sd_live_5d17', access: 'full', created_by: MAREN, created_at: NOW - 120 * DAY, last_used_at: NOW - 88 * DAY, revoked_at: NOW - 87 * DAY },
  { id: 'key_01jg8n3y', name: 'Old CI key', prefix: 'sd_live_b6f2', access: 'full', created_by: TOMASZ, created_at: NOW - 300 * DAY, last_used_at: NOW - 45 * DAY, revoked_at: NOW - 44 * DAY },
]

export const MODELS: ModelOption[] = [
  { id: 'anthropic/claude-haiku-4.5', name: 'Anthropic: Claude Haiku 4.5', prompt_usd_per_m: 1, context_length: 200_000 },
  { id: 'anthropic/claude-sonnet-4.5', name: 'Anthropic: Claude Sonnet 4.5', prompt_usd_per_m: 3, context_length: 1_000_000 },
  { id: 'openai/gpt-5-mini', name: 'OpenAI: GPT-5 Mini', prompt_usd_per_m: 0.25, context_length: 400_000 },
  { id: 'openai/gpt-5', name: 'OpenAI: GPT-5', prompt_usd_per_m: 1.25, context_length: 400_000 },
  { id: 'google/gemini-2.5-flash', name: 'Google: Gemini 2.5 Flash', prompt_usd_per_m: 0.3, context_length: 1_048_576 },
  { id: 'google/gemini-2.5-pro', name: 'Google: Gemini 2.5 Pro', prompt_usd_per_m: 1.25, context_length: 1_048_576 },
  { id: 'mistralai/mistral-small-3.2-24b-instruct', name: 'Mistral: Mistral Small 3.2 24B', prompt_usd_per_m: 0.1, context_length: 131_072 },
  { id: 'meta-llama/llama-4-maverick', name: 'Meta: Llama 4 Maverick', prompt_usd_per_m: 0.15, context_length: 1_048_576 },
  { id: 'qwen/qwen3-235b-a22b-2507', name: 'Qwen: Qwen3 235B A22B Instruct 2507', prompt_usd_per_m: 0.078, context_length: 262_144 },
  { id: 'deepseek/deepseek-chat-v3.1', name: 'DeepSeek: DeepSeek V3.1', prompt_usd_per_m: 0.2, context_length: 163_840 },
  { id: 'x-ai/grok-4-fast', name: 'xAI: Grok 4 Fast', prompt_usd_per_m: 0.2, context_length: 2_000_000 },
]

export const DEFAULT_SETTINGS: Settings = {
  billing: {
    trial_days: 14,
    card_at_signup: false,
    retry_attempts: 3,
    grace_days: 7,
    suspend_after_grace: true,
    proration: 'next_invoice',
    send_receipts: true,
  },
  assistant: {
    enabled: true,
    model: 'anthropic/claude-haiku-4.5',
    // The second one is retired upstream, so the picker shows its warning.
    fallbacks: ['openai/gpt-5-mini', 'cohere/command-r-08-2024'],
    length: 'medium',
    daily_cap_usd: 25,
    drafts_per_workspace: 200,
  },
  email: {
    from: 'Sundial <billing@sundial.example>',
    notify_owners: true,
    weekly_digest: false,
  },
}
