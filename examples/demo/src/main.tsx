import './index.css'
import { AdminProviders, createQueryClient, initPrefs } from 'admin-kit'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'

// Same key as the inline script in index.html.
initPrefs({ storageKey: 'sundial-admin-prefs' })

const queryClient = createQueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AdminProviders queryClient={queryClient}>
      <App />
    </AdminProviders>
  </StrictMode>,
)
