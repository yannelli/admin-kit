// Small pieces the demo's pages share. Domain words stay here and in lib/words.ts, not in the kit.
import { StatusPill } from 'admin-kit'
import type { WorkspaceSummary } from '@/api/types'
import { PLANS, WORKSPACE_STATUS } from '@/lib/words'

export function WorkspaceStatus({ w, size }: { w: Pick<WorkspaceSummary, 'status'>; size?: 'default' | 'lg' }) {
  // A trial is a state, not work in progress, so its info chip doesn't pulse.
  return <StatusPill status={WORKSPACE_STATUS[w.status]} size={size} pulse={false} />
}

/** "Team, 7 seats" */
export const planLine = (w: Pick<WorkspaceSummary, 'plan' | 'seats'>) => `${PLANS[w.plan].label}, ${w.seats} ${w.seats === 1 ? 'seat' : 'seats'}`
