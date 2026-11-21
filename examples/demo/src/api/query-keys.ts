import type { WorkspaceFilter } from './client'

/** Every query key in one place. Prefix keys (`workspaceLists`) invalidate a whole family. */
export const qk = {
  me: ['me'] as const,
  overview: ['overview'] as const,
  workspaceLists: ['workspaces'] as const,
  workspaces: (status: WorkspaceFilter, q: string) => ['workspaces', status, q] as const,
  workspace: (id: string) => ['workspace', id] as const,
  staffLists: ['staff'] as const,
  staff: (q: string) => ['staff', q] as const,
  keys: ['keys'] as const,
  settings: ['settings'] as const,
  models: ['models'] as const,
  integrations: ['integrations'] as const,
  broken: ['broken'] as const,
}
