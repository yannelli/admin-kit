// admin-kit: the public API. Everything is also importable by path (admin-kit/ui/button), and the
// whole src/ folder can be copied into an app as-is; imports inside it are relative.

// Styles live in ./styles/admin-kit.css; import "admin-kit/styles.css" from the app's CSS entry.

// Primitives: shadcn base-maia on @base-ui/react.
export * from './components/ui/alert-dialog'
export * from './components/ui/avatar'
export * from './components/ui/badge'
export * from './components/ui/button'
export * from './components/ui/checkbox'
export * from './components/ui/combobox'
export * from './components/ui/dialog'
export * from './components/ui/dropdown-menu'
export * from './components/ui/field'
export * from './components/ui/input'
export * from './components/ui/input-group'
export * from './components/ui/kbd'
export * from './components/ui/label'
export * from './components/ui/popover'
export * from './components/ui/progress'
export * from './components/ui/radio-group'
export * from './components/ui/select'
export * from './components/ui/separator'
export * from './components/ui/sheet'
export * from './components/ui/skeleton'
export * from './components/ui/spinner'
export * from './components/ui/switch'
export * from './components/ui/table'
export * from './components/ui/tabs'
export * from './components/ui/textarea'
export * from './components/ui/toggle'
export * from './components/ui/toggle-group'
export * from './components/ui/tooltip'

// Page building blocks.
export { PageHeader, Section, Row, Block, Facts, Fact, Mono } from './components/page'
export { Loading, SkeletonRows, ErrorState, EmptyState, QueryState } from './components/states'
export { StatusDot, StatusPill, Note, ReadOnlyNote, toneText, toneContainer } from './components/status'
export { Confirm } from './components/confirm'
export { ReasonDialog, CreateSecretDialog } from './components/dialogs'
export { useCopy, CopyButton, CopyField } from './components/copy'
export { Toaster, toast } from './components/toaster'
export { ChoiceSelect, SaveBar, StickySaveBar, type Choice, type SaveBarProps } from './components/fields'
export { NumberField } from './components/number-field'
export { OptionCards, type Option } from './components/option-cards'
export { SearchField } from './components/search-field'
export { SecretSection, SecretDialog, SecretField, useSecret, type Secret, type SecretStatus } from './components/secrets'
export { ListToolbar, FilterTabs, ShowMore, ResponsiveTable, type FilterTab, type Column } from './components/list'
export { StatTile, StatGrid, Meter, Figure } from './components/stats'
export { BarChart, type BarDatum, type BarSeries } from './components/bar-chart'
export { Timeline, type TimelineEvent } from './components/timeline'
export { LivePicker, type PickerItem } from './components/live-picker'
export { Monogram, PersonLine, TimeAgo } from './components/people'
export { AccessGate } from './components/access-gate'
export { AdminProviders } from './components/providers'

// The shell.
export { AdminShell } from './components/shell/admin-shell'
export { Wordmark } from './components/shell/wordmark'
export { NavList, useIsActive } from './components/shell/nav'
export { CommandMenu, filterCommands } from './components/shell/command-menu'
export { AccountMenu } from './components/shell/account-menu'
export { CustomizePanel } from './components/shell/customize-panel'
export { useAdminShell, type AdminShellActions } from './components/shell/context'
export type {
  AdminShellProps,
  NavItem,
  NavGroup,
  CommandItem,
  CommandSource,
  CommandConfig,
  AccountConfig,
  AccountMenuItem,
} from './components/shell/types'

// Hooks.
export { useDraft, changed } from './hooks/draft'
export { useSettingsDraft, useInvalidFields } from './hooks/settings-draft'
export { useDebounced } from './hooks/debounced'
export { usePrefs, useIsDark } from './hooks/prefs'
export { useSearchState, useSearchChoice, usePathTab } from './hooks/url-state'
export { useElementWidth } from './hooks/element-width'

// Data layer and helpers.
export { createHttp, ApiError, DEFAULT_MESSAGES, errorMessage, qs, enc, submitForm, type Http, type HttpOptions, type Method } from './lib/http'
export { createQueryClient, type ToastMeta, type QueryClientOptions } from './lib/query'
export { useCursorList, type Page, type CursorList, type CursorListOptions } from './lib/pagination'
export {
  createMockAdapter,
  paginate,
  matches,
  seeded,
  fail,
  MIN,
  HOUR,
  DAY,
  type MockAdapter,
  type MockContext,
  type MockHandler,
  type MockRoutes,
  type MockOptions,
} from './lib/mock'
export {
  initPrefs,
  prefsStore,
  isDark,
  themeScript,
  ACCENTS,
  DEFAULT_PREFS,
  type Prefs,
  type Theme,
  type Accent,
  type TextSize,
  type Density,
} from './lib/prefs'
export { timeAgo, dateTime, date, time, dayLabel, bytes, plural, initials, compact, percent, money, usd, perMillion, duration } from './lib/format'
export { MOD_KEY } from './lib/keys'
export { cn } from './lib/utils'
export type { Tone, StatusWords } from './lib/tone'
