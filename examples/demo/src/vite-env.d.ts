/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "1" serves fixture data from src/mock instead of calling the API. */
  readonly VITE_MOCK?: string
}
