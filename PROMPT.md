# Prompt template

A brief to paste into a coding agent working in a new project. It is based on the brief that produced a production super-admin portal, with the product specifics turned into placeholders and the reference files swapped for this kit.

How to use it:

1. Copy the template below into a file or straight into the agent's first message.
2. Replace every `{{PLACEHOLDER}}`. The ones that matter most are the contract, the endpoints and the pages; spend your time there.
3. Delete any line that doesn't apply (no CSRF header, no mock mode) instead of leaving it vague.
4. If the agent can read this repository, leave the kit paths as they are. If it can't, add the kit to the project first (see the README) and point the paths at the copy.

The section after the template explains why each part is there, so you can tell what is safe to cut.

## Template

````markdown
Build the **{{ADMIN_NAME}}** for {{PRODUCT}} as a React single-page app in `{{APP_DIR}}`. {{PRODUCT_CONTEXT: two or three sentences on what the product is and what the people using this admin do there, in concrete terms.}}

## Design: use admin-kit and match it exactly
The owner wants this to look and feel like their other admin panels: Vercel's 2026 type style (Geist) with a Google / Material 3 Expressive user experience. That system is packaged as admin-kit at `{{KIT_PATH}}` (MIT, the owner's own code; copying from it is expected). Study these first:
- `{{KIT_PATH}}/DESIGN.md`: tokens, sizes, motion, the UX rules, the copy rules and the banned patterns
- `{{KIT_PATH}}/PATTERNS.md`: a recipe with code for every kind of page below
- `{{KIT_PATH}}/examples/demo/src`: a complete admin built with the kit. Copy its structure: `api/` (types, client, query keys, hooks), `mock/`, `lib/words.ts`, `routes/`
- `{{KIT_PATH}}/packages/admin-kit/src/index.ts`: everything the kit exports

Use the kit's components; don't rebuild them. {{KIT_INSTALL: either "Add it as a git dependency: `bun add 'git+ssh://git@github.com/yannelli/admin-kit.git#admin-kit-pkg'`, and import from 'admin-kit'." or "Copy `{{KIT_PATH}}/packages/admin-kit/src` to `src/admin-kit` and import from '@/admin-kit'."}} Use the same stack: Vite, React 19, TypeScript, Tailwind v4 with `@tailwindcss/vite`, `@base-ui/react`, `lucide-react`, `wouter`, `@tanstack/react-query`, `sonner`. Default to the "ink" accent (Vercel monochrome). Support light, dark and system themes with the kit's prefs and the inline script in `index.html`.

**No AI-slop design, copy or UX.** No gradients, no emoji, no exclamation marks, no marketing phrasing ("Supercharge", "Seamlessly"), no decorative icon grids, no lorem-style filler. Use plain, specific, sentence-case labels and helper text the way the kit's demo does ("Required. Emailed to the owner, so write it for them."). Numbers are tabular, and ids and slugs are mono.

## Contract with the server (do not change it)
Types: `{{CONTRACT_TYPES_PATH}}`. Import it through a Vite and TS path alias such as `@shared/{{TYPES_MODULE}}`; don't copy it. Auth is {{AUTH: e.g. "the site's session cookie (same origin)"}}. Every mutation must send the header `{{CSRF_HEADER}}: 1`. Errors come back as `{ error }` with a 4xx or 5xx status: show them in toasts. On 401, redirect to `{{LOGIN_URL}}`.

Endpoints, all same-origin:
{{ENDPOINTS: one line each, in this shape:
- `GET /api/admin/me` → `Me`
- `GET /api/admin/things?status=<s|all>&q=&cursor=&limit=` → `Page<ThingSummary>`
- `GET /api/admin/things/:id` → `ThingDetail`
- `POST /api/admin/things/:id/actions` body `ThingAction` → `ThingDetail`
- `GET /api/admin/settings` → `Settings`; `PUT /api/admin/settings` body `Settings` → `Settings`}}

## Pages (wouter, base path `{{BASE_PATH}}`)
{{PAGES: a numbered list. For each page name what it shows and every control on it. Spell out:
- list pages: the tabs in order and which is the default, what search matches, the table columns
- detail pages: the sections, and every action: which are a plain confirm, which open a dialog that requires a reason, and who reads that reason
- settings pages: every field with its type (switch, number with unit, radio cards with a one-line description each, a dropdown filled live from an endpoint), and that there is one Save button for the page, disabled until something changes, with a toast on success
- keys and secrets: which are created here and shown once with a copy button, which are third-party keys that are write-only and show only the last four characters
See "Writing the pages section" below for an example at the right level of detail.}}

Shell: the kit's `AdminShell` with a wordmark (plain text "{{PRODUCT}}" plus a muted "Admin"{{LOGO_NOTE: ", no logo asset" or ", with the logomark at /img/logo.svg"}}). Pill nav: {{NAV: the main pages in order, then a "Settings" group}}. A ⌘K command menu that jumps to pages and finds {{RECORDS}} by {{RECORD_FIELDS}} via `?q=`. An account menu with "View site" (`{{SITE_URL}}`) and "Sign out" ({{SIGN_OUT: e.g. "a POST form to /logout"}}). The mobile bar and sheet come with the shell.

## Build setup
- Use bun, not npm or pnpm. `{{APP_DIR}}/package.json` gets its own dependencies. `vite.config.ts` uses `base: '{{BASE_PATH}}/'`, `build.outDir: '{{OUT_DIR}}'`, `emptyOutDir: true`. The dev server proxies {{PROXY_PATHS}} to `{{DEV_SERVER}}`.
- Add a mock mode for design work: when `VITE_MOCK=1`, serve fixture data from `src/mock` through the kit's `createMockAdapter` instead of fetching. Make the fixtures realistic: {{FIXTURES: what real-looking data means here, with two or three examples of names, ids, amounts or titles in the right register}}.
- Write only inside `{{APP_DIR}}`. {{OTHER_WORK: e.g. "Another engineer owns the server and is implementing the endpoints right now."}}

## Done means
- `cd {{APP_DIR}} && bun install && bunx tsc -b` passes, and `bun run build` writes `{{OUT_DIR}}/index.html` plus assets.
- You ran it in mock mode (`VITE_MOCK=1 bunx vite --port {{PORT}}`) and checked every page with a headless browser screenshot at 1440 and 390 wide, in light and dark for at least the overview, one list and one settings page. Chrome is at `{{CHROME_PATH}}`{{PLAYWRIGHT_NOTE: ", and Playwright browsers are in ~/.cache/ms-playwright"}}. You compared them with the kit's demo (`cd {{KIT_PATH}} && bun dev`) and fixed anything that looks off.
- Report which files you created, how routes map to pages, any contract ambiguities you resolved and how, and the paths of the screenshots.
````

## Why each part is there

**The opening paragraph** names the product and says what the people using the admin do. Agents pick labels, empty-state wording and fixture data from this paragraph. A vague one ("an admin for our app") produces vague copy ("Manage your items").

**The "match it exactly" section** lists files to study. The original brief listed the reference app's files one by one, and that is why the result matched: the agent read real code before writing any. Here the list points at the kit's docs, the demo and the public API. "Copying is expected" removes the hesitation agents have about reusing code.

**"Use the kit's components; don't rebuild them"** stops the most common drift: an agent that writes its own Card, Badge or Modal because it didn't look for one. Naming the install method up front avoids a detour.

**The stack line** pins the libraries so the agent doesn't swap in react-router, Radix or a chart library. Each swap brings a slightly different look or behaviour.

**"No AI-slop design, copy or UX"** is the owner's top requirement. It lists concrete tells (gradients, emoji, exclamation marks, two example marketing words, icon grids, filler) and gives one example of the wanted register. Agents follow a list of concrete bans far more reliably than a request to "make it look professional". DESIGN.md has the longer list.

**The contract section** says the types are shared and must not change, how auth works, the CSRF header, the error shape, and the 401 behaviour. These map one-to-one to `createHttp` options (`mutationHeaders`, `loginUrl`, `readError`), so the agent has nothing to invent. "Import it, don't copy it" keeps the admin and the server from drifting apart.

**The endpoint list** gives every method, path, query parameter and type. It also fixes the list contract (`status`, `q`, `cursor`, `limit` returning a `Page`) that `useCursorList` and the mock's `paginate` expect.

**The pages section** is where the result is decided. The original brief named every control: model rows with a live dropdown showing name, slug in mono and price; a radio group with a one-line description per option; "One Save button for the page, disabled until something changes, with a toast on success"; the reject dialog requiring a reason that goes to the person who submitted it; the key shown once with a copy button. Each of those sentences became a component in this kit. Leave a page underspecified and the agent fills it with a generic table.

**The shell paragraph** settles the wordmark (plain text beats an invented logo), the nav order, what the command menu searches, and how sign-out works.

**Build setup** keeps bun as the package manager (the owner insists), sets the base path and output folder so the build drops into the server's static files, and asks for a mock mode. Mock mode is what lets the agent see and screenshot every page before the server exists, and the "realistic fixtures" line, with examples, is what keeps lorem ipsum and "Test User 1" out of the screenshots.

**"Write only inside"** protects the rest of the repository, which is often being changed by someone else at the same time.

**Done means** makes the agent prove the work: a clean typecheck, a production build, and screenshots at both widths and both themes compared against a known-good reference. Without the screenshot step, layout problems on phones and in dark mode go unnoticed. The report list tells you where to look when you review.

## Writing the pages section

Aim for this level of detail on each page. This is the Assistant settings page from the demo:

```markdown
6. **Assistant** (`/settings/assistant`): settings for the model that drafts replies to clients.
   - **Reply drafts:** a switch "Draft replies" whose description says what On and Off mean. A model
     dropdown filled live from `GET /api/admin/models`, showing the name, the slug in mono and the input
     price per million tokens. A "Length" radio: Short / Medium / Detailed, each with a one-line description
     that mentions cost.
   - **Fallback models:** an ordered list of model dropdowns from the same endpoint, each with a remove
     button, and "Add fallback" under the list (at most three). A model can't be both the main model and
     a fallback. A saved model the live list no longer has stays selected with a warning.
   - **Limits:** number fields with descriptions: daily spending cap in dollars, drafts per workspace per day.
   - One Save button for the page, disabled until something changes, with a toast on success. When it
     can't save, the bar says why ("Choose a model for every fallback, or remove the empty one.").
```

And a detail page action:

```markdown
   Actions: Retry payment (confirm, shows the card and the amount), Refund last payment (dialog that
   requires a reason, kept on the workspace history), Suspend (dialog that requires a reason, emailed to
   the owner; the help text says so), Restore (confirm, only when suspended).
```

Things worth saying explicitly, because agents won't assume them:

- which tab a list opens on (the one that needs someone, such as "Needs review")
- which counts appear in the nav and on tabs
- who reads each reason
- which settings share a Save button
- which values are mono (ids, slugs, key prefixes)
- what the empty state of each list should say
