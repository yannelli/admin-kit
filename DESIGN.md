# Design

This is the visual system and the UX rules the kit encodes. The values come from `packages/admin-kit/src/styles/tokens.css`, `styles/admin-kit.css` and the component classes. When this file and the code disagree, the code wins; fix this file.

The look is Vercel's 2026 Geist type style and the behaviour is Google's Material 3 Expressive. The owner's first rule overrides both: nothing on the page may look, read or behave as if it were generated. The last section of this file lists what that means in practice.

## Type

| Use | Font | Size | Weight | Tracking | Class |
| --- | --- | --- | --- | --- | --- |
| Everything | Geist Variable | 16px base (`font-size: 100%`) | 400 | default | `font-sans` |
| Ids, slugs, key prefixes, addresses | Geist Mono Variable, slashed zero | 0.875em of the line | 400 | `tracking-tight` | `<Mono>` |
| Page title | Geist | 1.875rem (30px), `leading-tight` | 600 | -0.025em | `PageHeader` |
| Page description | Geist | 1rem (16px), muted, `max-w-prose` | 400 | default | `PageHeader` |
| Section title | Geist | 1.125rem (18px) | 600 | `tracking-tight` | `Section` |
| Section description, help text | Geist | 0.875rem (14px), muted | 400 | default | `text-sm text-muted-foreground` |
| Row label, nav item, button, table body | Geist | 0.9375rem (15px) | 500 for labels and nav | default | `text-[0.9375rem]` |
| Stat tile value | Geist | 1.75rem (28px), tabular | 600 | `tracking-tight` | `StatTile` |
| Hero figure (spend, collected today) | Geist | 2.25rem (36px), `leading-none`, tabular | 600 | -0.03em | inline |
| Wordmark | Geist | 1.25rem (20px) | 600, then 400 muted "Admin" | -0.035em | `Wordmark` |
| Chart axis labels | Geist | 0.6875rem (11px), tabular, muted | 400 | default | `BarChart` |

Rules:

- **Sentence case everywhere**: titles, buttons, tabs, menu items, column heads. "Create API key", never "Create API Key".
- **Tabular numbers** wherever numbers line up or change: counts, money, tables, timestamps, chart labels. Use the `tabular` utility.
- **Mono for things people copy or compare**: ids (`ws_nrhsz90m4c`), slugs (`anthropic/claude-haiku-4.5`), key prefixes (`sd_live_7f3a…`), regions (`eu-west-1`), invoice numbers, last four of a secret (`••••a7F2`). Not for prose, names or money.
- Headings use `text-balance`; long descriptions stay under `max-w-prose`.

Text size is a preference: `html[data-text="large"]` sets 112.5%, `"larger"` 125%. Everything is in rem, so the whole UI scales.

## Colour

All colours are oklch. Neutrals have zero chroma, so they are true greys.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--background` | `oklch(1 0 0)` | `oklch(0 0 0)` | Page |
| `--foreground` | `oklch(0.17 0 0)` | `oklch(0.955 0 0)` | Text |
| `--surface` | `oklch(0.982 0 0)` | `oklch(0.13 0 0)` | Table heads, save bars, CopyField |
| `--card` | `oklch(1 0 0)` | `oklch(0.145 0 0)` | Sections, tiles, list cards |
| `--popover` | `oklch(1 0 0)` | `oklch(0.185 0 0)` | Dialogs, menus, toasts |
| `--muted` | `oklch(0.962 0 0)` | `oklch(0.2 0 0)` | Hover fills, skeletons, tab track |
| `--muted-foreground` | `oklch(0.46 0 0)` | `oklch(0.74 0 0)` | Secondary text |
| `--accent` | `oklch(0.945 0 0)` | `oklch(0.25 0 0)` | Active command row; ink's brand container |
| `--border` | `oklch(0.905 0 0)` | white at 13% | Hairlines |
| `--input` | `oklch(0.79 0 0)` | white at 26% | Field borders, hovered card borders |
| `--sidebar` | `oklch(0.982 0 0)` | `oklch(0.09 0 0)` | Sidebar |

Status colours come in three steps, Material style: the strong colour for dots and bars, a pale container for chips and panels, and the text colour that reads on that container.

| Tone | Strong (light) | Container (light) | On container (light) | Means |
| --- | --- | --- | --- | --- |
| `ok` | `oklch(0.56 0.15 150)` | `oklch(0.95 0.045 150)` | `oklch(0.36 0.09 150)` | Done, healthy, paid |
| `warn` | `oklch(0.72 0.16 72)` | `oklch(0.955 0.06 88)` | `oklch(0.42 0.1 62)` | Needs a person |
| `bad` | `oklch(0.56 0.21 27)` | `oklch(0.955 0.03 25)` | `oklch(0.45 0.17 27)` | Failed, rejected, destructive |
| `info` | `oklch(0.56 0.17 255)` | `oklch(0.955 0.025 255)` | `oklch(0.42 0.14 258)` | In progress (pulses), or a neutral fact |
| `neutral` | muted-foreground at 60% | `--muted` | `--muted-foreground` | Inactive, cancelled |

Dark mode raises the strong colours to lightness 0.71 to 0.83 and drops the containers to 0.27 to 0.29.

The default brand accent is **ink**: the brand colour is the foreground (black on light, white on dark), the brand container is `--accent` grey, and only the focus ring is coloured (`oklch(0.56 0.17 255)` light, `oklch(0.74 0.14 255)` dark). Five more accents (blue 259, teal 200, green 152, violet 293, rose 12) only change `--brand-h` and `--brand-c`; people pick them in the Customize panel. Primary buttons, the active nav pill, checked option cards and chart bars all follow the brand.

**Never:** gradients, coloured shadows, tinted glass panels, a second accent colour, colour as the only signal (every status chip has words).

## Shape and space

`--radius` is 0.75rem (12px). The scale multiplies it:

| Element | Radius |
| --- | --- |
| Buttons, nav pills, search box, tabs, status chips, switches | full |
| Sections, stat tiles, list cards, error and empty panels | `rounded-3xl` = 1.65rem |
| Dialogs, alert dialogs | `rounded-4xl` = 1.95rem |
| Inputs, selects, option cards, notes, popovers, menus | `rounded-2xl` = 1.35rem |
| Menu and command rows | `rounded-xl` = 1.05rem |
| Toasts | 1.25rem |

| Element | Size |
| --- | --- |
| Button (default, sm, lg) | 44px, 36px, 52px tall |
| Input, select trigger, nav item, sidebar search | 44px tall |
| Live picker trigger, account button | 56px tall |
| Command menu input, mobile top bar | 64px tall |
| Command row | 48px |
| Switch | 28 × 48px |
| Sidebar | 18rem wide, sticky, full height, from `lg` (1024px) |
| Content column | up to 72rem (`max-w-6xl`), padding 20 / 32 / 48px, 32px top (48px on `lg`) |
| Section padding | 20px, 24px from `sm`; rows the same horizontally, 16px vertically |
| Gap between sections | 2.5rem (`gap-10`) |
| PageHeader bottom margin | 2rem |

Compact spacing (a preference) sets `--spacing` to 0.21rem in place of 0.25rem, which tightens every Tailwind spacing value at once.

Elevation is almost flat: cards are a 1px border on `--card`. Shadows appear only on floating things (menus, popovers, dialogs) and on the save bar while it floats with unsaved changes. Dialog backdrops are black at 45% with a slight blur.

## Motion

- `--ease-spring`: the Material 3 Expressive spatial spring, written as a `linear()` curve with a small overshoot. Used for presses, the nav pill, dialog entrances and the switch thumb.
- `--ease-emphasized`: `cubic-bezier(0.2, 0, 0, 1)`, for sheets and exits.
- `press`: anything tappable scales to 0.96 on `:active` over 260ms on the spring. Buttons, nav items, cards that link, option cards.
- The nav pill grows out of the middle on hover (`scale-x` 0.6 to 1, 500ms spring) and stays filled with the brand container when active.
- Info chips pulse a dot while something is in progress.
- `prefers-reduced-motion` turns all of it off.

## Focus and accessibility

- Focus is always visible: a 2.5px outline in `--ring`, 2px offset, unlayered so no component can remove it. Only the command menu's input opts out (`data-focus-ring="none"`), because the dialog already shows focus.
- A "Skip to content" link is the first focusable element.
- Touch targets are at least 44px. Icon-only buttons have an `aria-label`.
- Status is always in words as well as colour. Charts have a text summary (`role="img"` plus `aria-label`) and a hover title per bar.
- Times show relative ("5 minutes ago") with the exact date in `title` and a `<time dateTime>`.
- The command menu is a combobox with `aria-activedescendant`; arrow keys, Home, End and Enter work.

## Layout of a page

```
PageHeader        back link? / title / one-line description / actions on the right
                  (children: status chip, id in mono, a "still working" note, more actions)
ListToolbar       FilterTabs with counts  ·  SearchField
content           Sections separated by 2.5rem; tables on desktop, cards on phones
StickySaveBar     only on settings pages, last thing on the page
```

The sidebar has the wordmark, a pill-shaped search box with the ⌘K hint, the nav groups (main pages, then a "Settings" group, then links that leave the app), and the account button at the bottom. On phones the sidebar becomes a sheet behind a menu button, and search is an icon in the top bar.

## UX rules

These come from Material 3 Expressive and from what made the two source panels work.

1. **Search first:** ⌘K (Ctrl K) opens one box that jumps to any page, runs the common actions, switches the theme, and finds records by id or name. The sidebar's search pill opens the same menu.
2. **Pill navigation** with counts that need someone: "Workspaces 4" in warn when four are past due. A count that needs nobody isn't shown.
3. **Edits happen in dialogs** or on settings pages, never inline in a table cell. The one exception is a role select in a row, because it is a single choice that toasts when it changes.
4. **Every dialog says what will happen and names its button after it.** "Revoke key", "Suspend and send reason", "Refund payment". Cancel is always there.
5. **A reason is required** whenever an action affects someone else (suspend, reject, refund, deactivate). The help text says who reads it: "Required. Emailed to the owner, so write it for them."
6. **Things that can't be undone** say so, and the worst of them ask you to type the name (`Confirm typeToConfirm`).
7. **Toasts confirm a finished action** in a few words ("Key revoked", "Billing settings saved"). Errors from mutations toast on their own with the server's message. A first load that fails shows inline with "Try again"; a background refresh that fails toasts.
8. **Settings pages have one Save button.** It stays disabled until something changes, turns off again if the edit is undone by hand, says why it's blocked ("Fix the highlighted numbers to save."), offers Undo, and floats at the bottom of the screen while there are unsaved changes.
9. **Secrets are write-only.** Third-party keys are typed into a password field and afterwards only `••••` plus the last four characters show. Keys the app creates are shown once, with a copy button and "It won’t be shown again".
10. **The URL holds the view.** Tabs, search text and open create-dialogs (`?new=1`) live in the address, so Back, reload and pasted links work.
11. **Lists** show the most recently updated first, filter with pill tabs, search after a 300ms pause, and load more with "Show more" under "Showing 25 of 64". Tables become cards below `md` (or `lg` for wide tables). The whole row opens the record.
12. **Every screen handles loading, empty and error** the same way: skeletons where content is coming, an empty state that says what goes here and offers the next step, and the server's error sentence with Try again.
13. **Calm density:** generous row height (44px controls, 16px row padding), one idea per row, help text under every setting label, and no more than one primary button in view.
14. **Light, dark and system themes**, applied before first paint from localStorage, plus accent, text size and spacing in the Customize panel.

## Copy rules

The UI talks like a careful colleague: short, specific, plain. Every label below comes from a shipped admin panel or the demo.

**Say what is true and what to do next.**

| Do | Don't |
| --- | --- |
| Only server admins can see this | Access denied! |
| Ask the person who set up Sundial if you need a setting changed. | Please contact your administrator for assistance. |
| Can't reach Sundial. Check your connection and try again. | Oops! Something went wrong 😕 |
| That changed while you were looking. Refresh and try again. | Error 409: Conflict |
| Nothing needs review | No data |
| Bookings waiting on a refund decision show up here. | You're all caught up! 🎉 |
| No workspaces match. Nothing in past due matches “zzzz”. | No results found. |
| Still working. This page updates by itself. | Processing… please wait |

**Name buttons after the action.**

| Do | Don't |
| --- | --- |
| Revoke key | OK |
| Reject and send reason | Submit |
| Create unlimited key | Create New Unlimited API Key |
| I’ve copied it | Done! |
| Send test email | Test |
| Show more | Load More Results |
| Match this device | System Default |

**Help text explains the consequence, in one sentence.**

| Do | Don't |
| --- | --- |
| Unlimited keys skip every rate limit and daily quota. | Powerful keys for advanced use cases. |
| Stored encrypted. Only the last four characters are ever shown again. | Your key is safe with us. |
| Required. Sent to @username. | Please enter a reason (required field). |
| Kept on the account so other admins know why. | This helps us improve. |
| Off. Bookings are confirmed as soon as they’re paid. | Disabled |
| Days are UTC. Today is shown lighter because it isn’t over. | *Data may vary. |
| Saved on this device only. Changes apply right away. | Customize your experience! |

**Toasts are short past-tense facts.**

| Do | Don't |
| --- | --- |
| Key revoked | Success! Your API key has been revoked successfully. |
| Screening settings saved | Changes saved successfully! |
| Rejected. Your reason goes to the author. | Done ✅ |

**Rules behind those tables:**

- Sentence case. No Title Case Buttons.
- No exclamation marks. No emoji. No "Oops", "Whoops", "Uh-oh".
- No marketing words: supercharge, seamless, seamlessly, robust, powerful, leverage, delightful, effortless, unlock, elevate, streamline, cutting-edge, magic.
- No "please" in UI text and no "successfully". Say the fact.
- Name the thing: "the Stripe key", "@sbhatt", "Bramble & Oak Pilates". Avoid "this item" and "the resource".
- Numbers as numerals, with units: "7 days", "$25.00", "3 of 5 seats".
- Use the same word for the same thing everywhere; keep the vocabulary in one `words.ts` per app.
- Placeholders are realistic examples ("Card declined for 21 days after the grace period ended"), never instructions or lorem ipsum.
- Errors come from the server as full sentences (`{ "error": "Give a reason. It is sent to the owner." }`), and the client shows them as they are.

## What reads as generated, and is banned

**Design:** gradients (backgrounds, text, buttons), glowing or coloured shadows, glassmorphism panels, emoji as icons, decorative icon grids, a coloured icon tile on every card, "sparkles" icons on features that are not AI, stock avatars or generated faces (use initials), big hero headers inside an admin, rainbow charts, random accent colours per section.

**Copy:** everything in the copy rules above, plus filler descriptions that restate the title ("Manage your settings"), lorem ipsum, "Welcome back!", and fake precision in fixtures (`99.99%` uptime, `$1,234.56`).

**UX:** a confirm dialog with "Are you sure?" and OK/Cancel, toasts for things that didn't happen, spinners where a skeleton fits, infinite scroll in admin lists, modals that open more modals, settings that save on every keystroke with no feedback, and a Save button that is always enabled.
