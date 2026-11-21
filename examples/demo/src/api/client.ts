import { createHttp, enc, qs } from 'admin-kit'
import type {
  ApiKeySummary,
  ConnectionCheck,
  CreateKeyRequest,
  CreateKeyResponse,
  IntegrationStatus,
  Integrations,
  Me,
  ModelList,
  Overview,
  Page,
  SecretName,
  Settings,
  StaffMember,
  StaffUpdate,
  WorkspaceAction,
  WorkspaceDetail,
  WorkspaceStatus,
  WorkspaceSummary,
} from './types'

const MOCK = import.meta.env.VITE_MOCK === '1'

export const http = createHttp({
  baseUrl: '/api/admin',
  // The server rejects mutations without this header, which a cross-site form can't send.
  mutationHeaders: { 'X-Sundial-Admin': '1' },
  loginUrl: '/login?next=/admin',
  messages: { 403: 'Only Sundial admins can do that.' },
  // A dynamic import, so the fixtures never ship in a production build.
  mock: MOCK ? () => import('../mock/routes').then((m) => m.adapter) : null,
})

/** `attention` is the default tab: past-due workspaces. `all` is everything. */
export type WorkspaceFilter = WorkspaceStatus | 'all'

export const api = {
  me: () => http.get<Me>('/me'),
  overview: () => http.get<Overview>('/overview'),

  workspaces: (p: { status: WorkspaceFilter; q: string; cursor: string | null; limit?: number }) =>
    http.get<Page<WorkspaceSummary>>(`/workspaces${qs(p)}`),
  workspace: (id: string) => http.get<WorkspaceDetail>(`/workspaces/${enc(id)}`),
  act: (id: string, body: WorkspaceAction) => http.post<WorkspaceDetail>(`/workspaces/${enc(id)}/actions`, body),

  staff: (p: { q: string; cursor: string | null }) => http.get<Page<StaffMember>>(`/staff${qs(p)}`),
  updateStaff: (id: string, body: StaffUpdate) => http.patch<StaffMember>(`/staff/${enc(id)}`, body),
  invite: (body: { email: string; role: StaffMember['role'] }) => http.post<StaffMember>('/staff', body),

  keys: () => http.get<{ items: ApiKeySummary[] }>('/keys'),
  createKey: (body: CreateKeyRequest) => http.post<CreateKeyResponse>('/keys', body),
  revokeKey: (id: string) => http.del<ApiKeySummary>(`/keys/${enc(id)}`),

  settings: () => http.get<Settings>('/settings'),
  saveSettings: (body: Settings) => http.put<Settings>('/settings', body),
  models: () => http.get<ModelList>('/models'),
  testEmail: (to: string) => http.post<{ ok: true }>('/email/test', { to }),

  integrations: () => http.get<Integrations>('/integrations'),
  setSecret: (name: SecretName, value: string) => http.put<IntegrationStatus>(`/integrations/${name}`, { value }),
  clearSecret: (name: SecretName) => http.del<IntegrationStatus>(`/integrations/${name}`),
  checkConnection: (name: SecretName) => http.post<ConnectionCheck>(`/integrations/${name}/check`),

  /** Always fails, for the States page. */
  broken: () => http.get<never>('/broken'),
}
