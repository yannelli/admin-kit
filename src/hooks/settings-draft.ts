import { useState } from 'react'
import { useDraft } from './draft'

/** Tracks which fields on a page hold text that is not a valid number, so the page can block saving. */
export function useInvalidFields() {
  const [invalid, setInvalid] = useState<Record<string, true>>({})
  return {
    any: Object.keys(invalid).length > 0,
    track: (key: string) => (valid: boolean) =>
      setInvalid((prev) => {
        if (valid === !prev[key]) return prev
        const next = { ...prev }
        if (valid) delete next[key]
        else next[key] = true
        return next
      }),
    clear: () => setInvalid({}),
  }
}

/**
 * Everything a settings page with one Save button needs: the draft, which number fields hold
 * invalid text, and a `formKey` that changes on Undo. Put `key={formKey}` on the form's wrapper so
 * number fields showing half-typed text start fresh when the person undoes.
 *
 * `dirty` also counts half-typed invalid numbers as an unsaved edit, so Undo shows for them too.
 * Pass `disabled={invalid.any}` to the save bar so they can't be saved.
 */
export function useSettingsDraft<T extends object>(source: T) {
  const draft = useDraft(source)
  const invalid = useInvalidFields()
  const [version, setVersion] = useState(0)
  return {
    ...draft,
    dirty: draft.dirty || invalid.any,
    invalid,
    formKey: version,
    reset: () => {
      draft.reset()
      invalid.clear()
      setVersion((n) => n + 1)
    },
  }
}
