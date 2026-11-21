/**
 * Every status in the UI maps to one of five tones. The tone picks the colour; the label always
 * says it in words too, so colour is never the only signal.
 */
export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral'

/** How a status reads: "Needs review" in warn, "Published" in ok. Keep one table of these per app. */
export interface StatusWords {
  label: string
  tone: Tone
  /** Optional one-line explanation, for tooltips or detail pages. */
  detail?: string
}
