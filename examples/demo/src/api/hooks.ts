import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCursorList } from 'admin-kit'
import { api, type WorkspaceFilter } from './client'
import { qk } from './query-keys'
import type { CreateKeyRequest, SecretName, Settings, StaffMember, StaffUpdate, WorkspaceAction } from './types'

export const useMe = () => useQuery({ queryKey: qk.me, queryFn: api.me, staleTime: 5 * 60_000 })

export const useOverview = () => useQuery({ queryKey: qk.overview, queryFn: api.overview, refetchInterval: 60_000 })

export const useWorkspaces = (status: WorkspaceFilter, q: string) =>
  useCursorList({ queryKey: qk.workspaces(status, q), fetchPage: (cursor) => api.workspaces({ status, q, cursor }) })

export const useWorkspace = (id: string) => useQuery({ queryKey: qk.workspace(id), queryFn: () => api.workspace(id) })

/** One mutation for every workspace action. The page passes its own success toast, since it knows the wording. */
export function useWorkspaceAction(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: WorkspaceAction) => api.act(id, body),
    onSuccess: (detail) => {
      qc.setQueryData(qk.workspace(id), detail)
      qc.invalidateQueries({ queryKey: qk.workspaceLists })
      qc.invalidateQueries({ queryKey: qk.overview })
    },
  })
}

export const useStaff = (q: string) => useCursorList({ queryKey: qk.staff(q), fetchPage: (cursor) => api.staff({ q, cursor }) })

export function useUpdateStaff() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: StaffUpdate & { id: string }) => api.updateStaff(id, body as StaffUpdate),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.staffLists }),
  })
}

export function useInvite() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: { email: string; role: StaffMember['role'] }) => api.invite(body),
    onSuccess: (person) => qc.invalidateQueries({ queryKey: qk.staffLists }).then(() => person),
  })
}

export const useKeys = () => useQuery({ queryKey: qk.keys, queryFn: api.keys })

export function useCreateKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: CreateKeyRequest) => api.createKey(body),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.keys }),
  })
}

export function useRevokeKey() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.revokeKey(id),
    meta: { success: 'Key revoked' },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.keys }),
  })
}

export const useSettings = () => useQuery({ queryKey: qk.settings, queryFn: api.settings })

/** Saves the whole settings object. Writing the answer into the cache makes the page's draft clean again. */
export function useSaveSettings(success: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: Settings) => api.saveSettings(body),
    meta: { success },
    onSuccess: (data) => {
      qc.setQueryData(qk.settings, data)
      qc.invalidateQueries({ queryKey: qk.overview })
    },
  })
}

export const useModels = () => useQuery({ queryKey: qk.models, queryFn: api.models, staleTime: 10 * 60_000 })

export const useTestEmail = () => useMutation({ mutationFn: (to: string) => api.testEmail(to) })

export const useIntegrations = () => useQuery({ queryKey: qk.integrations, queryFn: api.integrations })

export function useSetSecret(name: SecretName, success: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (value: string) => api.setSecret(name, value),
    meta: { success },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.integrations }),
  })
}

export function useClearSecret(name: SecretName, success: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api.clearSecret(name),
    meta: { success },
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.integrations }),
  })
}

/** Quiet: the page turns the answer into its own toast, including a failed check. */
export const useCheckConnection = (name: SecretName) => useMutation({ mutationFn: () => api.checkConnection(name), meta: { quiet: true } })
