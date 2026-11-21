import { createContext, useContext } from 'react'

export interface AdminShellActions {
  /** Open the ⌘K menu. */
  openCommand: () => void
  /** Open the Customize panel, when the shell has `customize` on. */
  openCustomize: () => void
}

export const AdminShellContext = createContext<AdminShellActions | null>(null)

/** Shell actions for pages, such as a "Search" button that opens the command menu. */
export function useAdminShell(): AdminShellActions {
  const actions = useContext(AdminShellContext)
  if (!actions) throw new Error('useAdminShell() used outside <AdminShell>')
  return actions
}
