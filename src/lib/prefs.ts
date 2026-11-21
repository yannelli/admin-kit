// Look-and-feel preferences, saved per device in localStorage: theme, accent, text size and spacing.
// The inline script from `themeScript()` applies the same attributes before
// first paint, so a reload never flashes the wrong theme.

export type Theme = 'system' | 'light' | 'dark'
export type Accent = 'ink' | 'blue' | 'green' | 'violet' | 'rose' | 'teal'
export type TextSize = 'default' | 'large' | 'larger'
export type Density = 'comfortable' | 'compact'

export interface Prefs {
  theme: Theme
  accent: Accent
  textSize: TextSize
  density: Density
}

export const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: 'ink', label: 'Ink', swatch: 'oklch(0.2 0 0)' },
  { id: 'blue', label: 'Blue', swatch: 'oklch(0.55 0.19 259)' },
  { id: 'teal', label: 'Teal', swatch: 'oklch(0.55 0.12 200)' },
  { id: 'green', label: 'Green', swatch: 'oklch(0.55 0.14 152)' },
  { id: 'violet', label: 'Violet', swatch: 'oklch(0.55 0.2 293)' },
  { id: 'rose', label: 'Rose', swatch: 'oklch(0.58 0.19 12)' },
]

export const DEFAULT_PREFS: Prefs = { theme: 'system', accent: 'ink', textSize: 'default', density: 'comfortable' }

let storageKey = 'admin-kit-prefs'
let defaults: Prefs = DEFAULT_PREFS
let prefs: Prefs = DEFAULT_PREFS
let started = false
const listeners = new Set<() => void>()
const darkQuery = () => window.matchMedia('(prefers-color-scheme: dark)')

function load(): Prefs {
  try {
    return { ...defaults, ...(JSON.parse(localStorage.getItem(storageKey) ?? '{}') as Partial<Prefs>) }
  } catch {
    return defaults
  }
}

export const isDark = (p: Prefs = prefs) => p.theme === 'dark' || (p.theme === 'system' && darkQuery().matches)

function apply() {
  const root = document.documentElement
  const dark = isDark()
  root.classList.toggle('dark', dark)
  root.dataset.accent = prefs.accent
  root.dataset.text = prefs.textSize
  root.dataset.density = prefs.density
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#000000' : '#ffffff'))
}

const notify = () => listeners.forEach((fn) => fn())

/**
 * Call once in main.tsx before rendering. Use a storage key unique to the app, and the same key
 * in the index.html script from `themeScript()`.
 */
export function initPrefs(options: { storageKey?: string; defaults?: Partial<Prefs> } = {}) {
  if (options.storageKey) storageKey = options.storageKey
  defaults = { ...DEFAULT_PREFS, ...options.defaults }
  prefs = load()
  if (!started) {
    started = true
    darkQuery().addEventListener('change', () => {
      prefs = { ...prefs }
      apply()
      notify()
    })
    window.addEventListener('storage', (e) => {
      if (e.key !== storageKey) return
      prefs = load()
      apply()
      notify()
    })
  }
  apply()
}

export const prefsStore = {
  get: () => prefs,
  set(patch: Partial<Prefs>) {
    prefs = { ...prefs, ...patch }
    localStorage.setItem(storageKey, JSON.stringify(prefs))
    apply()
    notify()
  },
  reset() {
    localStorage.removeItem(storageKey)
    prefs = defaults
    apply()
    notify()
  },
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => {
      listeners.delete(fn)
    }
  },
}

/**
 * The script to inline in index.html's <head>, so the saved theme applies before first paint.
 * Copy the output into the page (see the demo's index.html), or inject it from a Vite plugin.
 */
export function themeScript(key = storageKey, fallback: Prefs = defaults): string {
  return `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(key)})||'{}'),d=document.documentElement,t=p.theme||${JSON.stringify(fallback.theme)},k=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);if(k)d.classList.add('dark');d.dataset.accent=p.accent||${JSON.stringify(fallback.accent)};d.dataset.text=p.textSize||${JSON.stringify(fallback.textSize)};d.dataset.density=p.density||${JSON.stringify(fallback.density)};document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute('content',k?'#000000':'#ffffff')})}catch(e){}`
}
