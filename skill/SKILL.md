---
name: admin-kit
description: Build or change an admin panel, back office, dashboard or super-admin portal in a React project the way the owner wants it, using admin-kit (Geist type, Material 3 Expressive UX, no AI-slop design or copy). Use it whenever a task adds or edits admin pages, settings screens, an app shell with a sidebar and ⌘K menu, or the data layer behind them.
---

# admin-kit

The owner's admin panels share one design system, packaged as admin-kit. Every new admin panel should be built from it and should look and behave the same.

The kit lives at `/home/ubuntu/workspace/admin-kit`. If that path doesn't exist on this machine, ask the owner where the kit is before going further. Call that folder `KIT` below.

## Read before writing code

1. `KIT/DESIGN.md`: tokens, sizes, motion, the UX rules, the copy rules and what is banned.
2. `KIT/PATTERNS.md`: the recipe for each kind of page (overview, list, detail, people, API keys, settings with one Save, integrations, tabs, command menu, states).
3. `KIT/examples/demo/src`: a complete admin built with the kit. Copy its structure.
4. `KIT/packages/admin-kit/src/index.ts`: everything the kit exports. Look here before writing any component.

For a whole new admin panel, `KIT/PROMPT.md` is the brief to work from; ask the owner for the API contract and the pages if they haven't given them.

## How to bring it into the project

- **Bun workspace or git:** `"admin-kit": "workspace:*"`, or `bun add "git+ssh://git@github.com/yannelli/admin-kit.git#admin-kit-pkg"`. Import from `'admin-kit'` or `'admin-kit/ui/<name>'`.
- **Copied in:** copy `KIT/packages/admin-kit/src` to `src/admin-kit` and import from `'@/admin-kit'`.

Then `@import "tailwindcss"; @import "admin-kit/styles.css";` in the CSS entry, `initPrefs({ storageKey })` and `<AdminProviders>` in `main.tsx`, and the theme script in `index.html` (PATTERNS.md section 1). Use bun for everything, never npm or pnpm.

## Rules that are easy to get wrong

- Use the kit's pieces (`PageHeader`, `Section`, `Row`, `StatusPill`, `ReasonDialog`, `StickySaveBar`, `ResponsiveTable`, …). Don't write your own card, badge, modal or table wrapper.
- Sentence case for every label. No exclamation marks, no emoji, no gradients, no marketing words (supercharge, seamless, robust, powerful, leverage, delightful), no "please" or "successfully" in UI text, no lorem ipsum in fixtures.
- Numbers use the `tabular` class. Ids, slugs, key prefixes and regions are in `<Mono>`.
- Buttons are named after what they do ("Revoke key"), and every dialog says what will happen.
- Actions that affect someone else need a reason (`ReasonDialog`), and the help text says who reads it.
- Settings pages have one Save button, disabled until something changes (`useSettingsDraft` plus `StickySaveBar`).
- Third-party secrets are write-only and show only the last four characters (`SecretSection`). Secrets the app creates are shown once with a copy button (`CreateSecretDialog`).
- Mutations toast through `meta: { success: '…' }`; errors toast on their own. First-load failures show inline with `ErrorState`.
- Filters, search and open create-dialogs live in the URL (`useSearchState`, `useSearchChoice`).
- Every list handles loading, empty, search-empty and error.
- Keep the app's vocabulary in one `lib/words.ts`.

## Before saying it's done

1. `bunx tsc -b` passes and `bun run build` succeeds.
2. Run the app with mock data (`VITE_MOCK=1`) and screenshot every page you touched with headless Chrome at 1440 and 390 wide, light and dark for at least one list and one settings page. Compare against the kit's demo (`cd KIT && bun dev`, then open http://localhost:5180/admin/) or the reference shots in `KIT/docs/screenshots`, and fix what looks worse.
3. Read every string you added against the copy rules in DESIGN.md.
4. Report the files you changed, the screenshots, and anything in the contract you had to guess.
