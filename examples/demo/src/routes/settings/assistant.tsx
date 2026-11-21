import {
  Block,
  Button,
  compact,
  LivePicker,
  NumberField,
  OptionCards,
  PageHeader,
  perMillion,
  type PickerItem,
  QueryState,
  Row,
  Section,
  StickySaveBar,
  Switch,
  timeAgo,
  useSettingsDraft,
} from 'admin-kit'
import { Plus, X } from 'lucide-react'
import { useModels, useSaveSettings, useSettings } from '@/api/hooks'
import type { ModelList, Settings } from '@/api/types'
import { LENGTH } from '@/lib/words'

type Assistant = Settings['assistant']

/** The live model list, in the picker's shape: name, slug, and input price per million tokens. */
const toItems = (list: ModelList | undefined): PickerItem[] | undefined =>
  list?.items.map((m) => ({ id: m.id, name: m.name, meta: perMillion(m.prompt_usd_per_m), metaDetail: `${compact(m.context_length)} context` }))

function Fallbacks({ value, primary, onChange }: { value: string[]; primary: string; onChange: (next: string[]) => void }) {
  const models = useModels()
  const items = toItems(models.data)
  return (
    <Section
      id="fallbacks"
      title="Fallback models"
      description="Tried in order when the main model fails or times out. Leave the list empty to show staff an error instead."
      flush
    >
      {value.length > 0 && (
        <ol>
          {value.map((id, i) => {
            const taken = new Set([primary, ...value.filter((_, j) => j !== i)])
            return (
              <li key={i} className="flex items-start gap-3 border-b px-5 py-3.5 sm:px-6">
                <span aria-hidden className="tabular flex h-14 w-5 shrink-0 items-center text-sm text-muted-foreground">
                  {i + 1}
                </span>
                <LivePicker
                  value={id}
                  onChange={(next) => onChange(value.map((m, j) => (j === i ? next : m)))}
                  items={items}
                  loading={models.isPending}
                  taken={taken}
                  takenNote="Already in use"
                  missingNote="OpenRouter doesn’t list this model right now. Drafts skip it."
                  label={`Fallback model ${i + 1}`}
                  searchPlaceholder="Search by name or slug"
                />
                <div className="flex h-14 items-center">
                  <Button variant="ghost" size="icon-sm" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`Remove fallback model ${i + 1}`}>
                    <X />
                  </Button>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <Button variant="outline" size="sm" onClick={() => onChange([...value, ''])} disabled={value.length >= 3}>
          <Plus data-icon="inline-start" />
          Add fallback
        </Button>
        <span className="text-sm text-muted-foreground">
          {models.error
            ? 'Couldn’t load the model list from OpenRouter.'
            : models.data
              ? `${models.data.items.length} models on OpenRouter, checked ${timeAgo(models.data.fetched_at)}`
              : 'Loading the model list'}
        </span>
      </div>
    </Section>
  )
}

function AssistantForm({ settings }: { settings: Settings }) {
  const { draft, dirty, set, reset, invalid, formKey } = useSettingsDraft<Assistant>(settings.assistant)
  const save = useSaveSettings('Assistant settings saved')
  const models = useModels()

  const problem = invalid.any
    ? 'Fix the highlighted numbers to save.'
    : draft.enabled && !draft.model
      ? 'Choose a model for reply drafts.'
      : draft.fallbacks.some((m) => !m)
        ? 'Choose a model for every fallback, or remove the empty one.'
        : null

  return (
    <div key={formKey} className="flex flex-col gap-10">
      <Section id="drafts" title="Reply drafts" description="When a client messages a studio, the assistant drafts a reply for staff to edit and send." flush>
        <Row
          label="Draft replies"
          htmlFor="assistant-enabled"
          description={draft.enabled ? 'On. Staff see a draft under every new message.' : 'Off. Staff write every reply themselves.'}
        >
          <Switch id="assistant-enabled" checked={draft.enabled} onCheckedChange={(enabled) => set({ enabled })} />
        </Row>
        <Block>
          <div className="flex flex-col gap-1">
            <label htmlFor="assistant-model" className="text-[0.9375rem] font-medium">
              Model
            </label>
            <span className="text-sm text-muted-foreground">Chat models on OpenRouter. Prices are per million input tokens.</span>
          </div>
          <div className="sm:max-w-xl">
            <LivePicker
              id="assistant-model"
              value={draft.model}
              onChange={(model) => set({ model })}
              items={toItems(models.data)}
              loading={models.isPending}
              taken={new Set(draft.fallbacks)}
              takenNote="Already a fallback"
              label="Reply drafts model"
              searchPlaceholder="Search by name or slug"
            />
          </div>
        </Block>
        <Block>
          <span className="text-[0.9375rem] font-medium">Length</span>
          <OptionCards label="Reply length" value={draft.length} onChange={(length) => set({ length })} options={LENGTH} />
        </Block>
      </Section>

      <Fallbacks value={draft.fallbacks} primary={draft.model} onChange={(fallbacks) => set({ fallbacks })} />

      <Section id="limits" title="Limits" description="Days start at midnight UTC." flush>
        <Row label="Daily spending cap" htmlFor="daily-cap" description="Drafting stops for the rest of the day once OpenRouter charges reach this.">
          <NumberField
            id="daily-cap"
            value={draft.daily_cap_usd}
            onChange={(daily_cap_usd) => set({ daily_cap_usd })}
            onValidChange={invalid.track('daily_cap_usd')}
            decimals={2}
            max={10_000}
            prefix="$"
          />
        </Row>
        <Row label="Drafts per workspace" htmlFor="drafts-per-workspace" description="So one busy studio can’t use up the whole day’s cap.">
          <NumberField
            id="drafts-per-workspace"
            value={draft.drafts_per_workspace}
            onChange={(drafts_per_workspace) => set({ drafts_per_workspace })}
            onValidChange={invalid.track('drafts_per_workspace')}
            integer
            max={100_000}
            suffix="a day"
          />
        </Row>
      </Section>

      <StickySaveBar
        dirty={dirty}
        pending={save.isPending}
        problem={dirty ? problem : null}
        disabled={!!problem}
        onReset={reset}
        onSave={() => save.mutate({ ...settings, assistant: draft })}
      />
    </div>
  )
}

export default function AssistantPage() {
  const settings = useSettings()
  return (
    <>
      <PageHeader title="Assistant" description="The model that drafts replies to clients’ messages, what it may spend, and what happens when it fails." />
      <QueryState query={settings}>{(data) => <AssistantForm settings={data} />}</QueryState>
    </>
  )
}
