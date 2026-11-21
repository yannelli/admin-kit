# admin-kit

An admin-panel design system, pulled out of two production admin panels so other projects can build the same kind of admin panel without starting from a copy of either one.

It has three parts:

- **`packages/admin-kit`**: the library. Tokens and CSS, the shadcn base-maia primitives on Base UI, the page building blocks (PageHeader, Section, Row, dialogs, states), the app shell (sidebar with pill nav, ⌘K menu, account menu, mobile bar), and the data layer (http client, query client with toast meta, cursor pagination, a mock adapter, the settings draft).
- **`examples/demo`**: Sundial Admin, a runnable super-admin for a made-up booking product for studios and clinics. It uses every pattern on realistic mock data.
- **Docs**: [DESIGN.md](DESIGN.md) for the visual system and the copy rules, [PATTERNS.md](PATTERNS.md) for page recipes with code, [PROMPT.md](PROMPT.md) for a brief you can paste into a coding agent, and [skill/SKILL.md](skill/SKILL.md), a Claude Code skill that points an agent at all of this.

The look is Vercel's 2026 Geist type style: Geist and Geist Mono, monochrome "ink" by default, hairline cards, tight headings. The behaviour follows Google's Material 3 Expressive: pill navigation, a search-first command menu, edits in dialogs, toasts for results, spring motion, and plain sentence-case copy.

![Overview, desktop, light](docs/screenshots/overview--desktop--light.png)

## Stack

These are the versions the kit is built and tested with.

| Piece | Version | Role |
| --- | --- | --- |
| bun | 1.4.3 | Package manager and script runner. Use it in place of npm or pnpm. |
| React | ^19.3.1 | UI |
| Vite | ^8.3.8 with `@vitejs/plugin-react` ^6.3.0 | Dev server and build |
| TypeScript | ^7.0.2 | Types (`tsc -b`) |
| Tailwind CSS | ^4.3.5 with `@tailwindcss/vite` | Styling, CSS-first config |
| `@base-ui/react` | ^1.9.0 | Accessible primitives under the shadcn components |
| shadcn | 4.23.0, style `base-maia` | Where `components/ui/*` came from |
| `@tanstack/react-query` | ^5.108.0 | Server state, toasts on mutations |
| wouter | ^3.13.0 | Routing, including search params |
| sonner | ^2.0.8 | Toasts |
| lucide-react | ^1.75.0 | Icons |
| `@fontsource-variable/geist`, `geist-mono` | ^5.3.0 | Fonts, self-hosted |
| `cn` | ^0.5.2 | Class merging (clsx plus tailwind-merge) |
| `class-variance-authority` | ^0.7.1 | Component variants |
| `tw-animate-css` | ^1.4.0 | Enter and exit animations |

One change from the source: the kit carries the few custom variants it needs from `shadcn/tailwind.css` in `styles/variants.css`, so an app doesn't need the shadcn CLI package installed at runtime.

## Run the demo

```sh
bun install
bun dev          # http://localhost:5180/admin/
bun run build    # typecheck and build examples/demo into examples/demo/dist
bun run check    # typecheck the kit and the demo
```

The demo always runs on fixtures from `examples/demo/src/mock`, so no server is needed. Edits stick until you reload.

## Two ways to use it in a project

### 1. As a dependency (workspace or git)

The package is source only (TypeScript and CSS, no build step), so Vite compiles it along with the app.

**Inside a bun workspace**, put the kit in `packages/admin-kit` (copy it, or add this repo as a git submodule and list `vendor/admin-kit/packages/*` under `workspaces`), then:

```json
{ "dependencies": { "admin-kit": "workspace:*" } }
```

**From git**, bun installs a repository's root, and the kit lives in a subfolder. So publish a branch that holds only the package and depend on that branch:

```sh
# in this repo, after committing
bun run pkg:branch                  # makes or moves the branch admin-kit-pkg
git push origin admin-kit-pkg       # when the repo has a remote

# in the app
# (the repo is private, so use SSH: bun's github: shorthand cannot see private repos)
bun add "git+ssh://git@github.com/yannelli/admin-kit.git#admin-kit-pkg"
# or, for a local clone: bun add "git+file:///path/to/admin-kit#admin-kit-pkg"
```

If bun answers "no commit matching" after the branch moved, its cached clone is stale: run `bun pm cache rm` and add it again.

Either way, install the peer dependencies in the app:

```sh
bun add react react-dom @base-ui/react @tanstack/react-query wouter sonner lucide-react
bun add -d vite @vitejs/plugin-react tailwindcss @tailwindcss/vite typescript @types/react @types/react-dom
```

Then wire it up (the full version is in [PATTERNS.md](PATTERNS.md#1-app-setup)):

```css
/* src/index.css */
@import "tailwindcss";
@import "admin-kit/styles.css";
```

```tsx
// src/main.tsx
import './index.css'
import { AdminProviders, createQueryClient, initPrefs } from 'admin-kit'
import { createRoot } from 'react-dom/client'
import { App } from './app'

initPrefs({ storageKey: 'myapp-admin-prefs' })
createRoot(document.getElementById('root')!).render(
  <AdminProviders queryClient={createQueryClient()}>
    <App />
  </AdminProviders>,
)
```

Import from the root (`import { PageHeader, Section, Button } from 'admin-kit'`) or by path, shadcn style (`import { Button } from 'admin-kit/ui/button'`). Because the package is source, the app's `tsc` checks it with the app's settings; the kit compiles under `strict`, `noUnusedLocals` and `verbatimModuleSyntax`.

### 2. Copied in, shadcn style

Copy the source into the app and own it:

```sh
cp -R path/to/admin-kit/packages/admin-kit/src src/admin-kit
bun add @base-ui/react @tanstack/react-query wouter sonner lucide-react react react-dom \
  cn class-variance-authority tw-animate-css @fontsource-variable/geist @fontsource-variable/geist-mono
```

```css
@import "tailwindcss";
@import "./admin-kit/styles/admin-kit.css";
```

```tsx
import { AdminShell, PageHeader } from '@/admin-kit'
```

Every import inside `src/` is relative, so the folder works wherever it lands, and you can edit any file. To take only part of it, follow the layers: `components/ui/*` needs only `cn`; the composites in `components/*` use `ui/` and `lib/`; `components/shell/*` uses everything. If you also add primitives with `bunx shadcn add`, use `"style": "base-maia"` in `components.json` and point the `ui` alias at `@/admin-kit/components/ui`.

Both modes were tested from scratch projects in `/tmp`: a git install of the `admin-kit-pkg` branch (dev server and `vite build`) and a copied-in `src/admin-kit` (`tsc` and `vite build`).

## Repository layout

```
admin-kit/
├── packages/admin-kit/     the library (source only: TypeScript and CSS)
├── examples/demo/          Sundial Admin, the runnable example on mock data
├── docs/screenshots/       reference screenshots of the demo, desktop and mobile, light and dark
├── skill/SKILL.md          Claude Code skill; copy the folder to ~/.claude/skills/admin-kit
├── DESIGN.md  PATTERNS.md  PROMPT.md
└── package.json            bun workspace: dev, build, check, pkg:branch
```

## What's in the package

```
packages/admin-kit/src
├── index.ts                 public API
├── styles/
│   ├── admin-kit.css        entry: fonts, theme mapping, press, tabular, focus ring, prefs
│   ├── tokens.css           oklch tokens, light and dark, accents
│   └── variants.css         data-* variants from shadcn/tailwind.css
├── components/
│   ├── ui/                  28 shadcn base-maia primitives (button, dialog, select, combobox, tabs, …)
│   ├── page.tsx             PageHeader, Section, Row, Block, Facts, Fact, Mono
│   ├── states.tsx           Loading, SkeletonRows, ErrorState, EmptyState, QueryState
│   ├── status.tsx           StatusDot, StatusPill, Note, ReadOnlyNote, toneText
│   ├── list.tsx             ListToolbar, FilterTabs, ResponsiveTable, ShowMore
│   ├── stats.tsx            StatTile, StatGrid, Meter, Figure
│   ├── bar-chart.tsx        BarChart (inline SVG)
│   ├── timeline.tsx         Timeline
│   ├── confirm.tsx          Confirm (with optional type-to-confirm)
│   ├── dialogs.tsx          ReasonDialog, CreateSecretDialog
│   ├── secrets.tsx          SecretSection, SecretDialog, SecretField, useSecret
│   ├── fields.tsx           ChoiceSelect, SaveBar, StickySaveBar
│   ├── number-field.tsx     NumberField
│   ├── option-cards.tsx     OptionCards
│   ├── live-picker.tsx      LivePicker
│   ├── search-field.tsx     SearchField
│   ├── copy.tsx             CopyButton, CopyField, useCopy
│   ├── people.tsx           Monogram, PersonLine, TimeAgo
│   ├── access-gate.tsx      AccessGate
│   ├── providers.tsx        AdminProviders
│   ├── toaster.tsx          Toaster, toast
│   └── shell/               AdminShell, Wordmark, NavList, CommandMenu, AccountMenu, CustomizePanel
├── hooks/                   useDraft, useSettingsDraft, useSearchState, useSearchChoice, usePathTab, …
└── lib/                     createHttp, createQueryClient, useCursorList, createMockAdapter, prefs, format
```

## Where it came from

The kit was extracted from two production admin panels. The first supplied the primitives, tokens, states, status pills, confirm, copy, toaster, option cards, the shell, the Customize panel (accent, text size, spacing), path-based settings tabs (`usePathTab`), `changed()` for partial saves and the inline `SecretField`. The second built on that and added the number field, search field, choice select, sticky save bar, settings draft, model picker, write-only secrets, the shown-once key dialog, the spend chart and the mock layer. The kit generalizes both: the shell is configured by props, domain words moved into the app, and the product-specific picker, chart and dialogs became `LivePicker`, `BarChart`, `ReasonDialog` and `CreateSecretDialog`.

## License

MIT. See [LICENSE](LICENSE).
