import { Block, NumberField, OptionCards, PageHeader, QueryState, Row, Section, StickySaveBar, Switch, useSettingsDraft } from 'admin-kit'
import { useSaveSettings, useSettings } from '@/api/hooks'
import type { Settings } from '@/api/types'
import { PRORATION } from '@/lib/words'

type Billing = Settings['billing']

function BillingForm({ settings }: { settings: Settings }) {
  const { draft, dirty, set, reset, invalid, formKey } = useSettingsDraft<Billing>(settings.billing)
  const save = useSaveSettings('Billing settings saved')
  return (
    <div key={formKey} className="flex flex-col gap-10">
      <Section id="trials" title="Trials" description="New workspaces start on a trial of the Team plan." flush>
        <Row label="Trial length" htmlFor="trial-days" description="How long a new workspace can use Sundial before it needs a card.">
          <NumberField id="trial-days" value={draft.trial_days} onChange={(trial_days) => set({ trial_days })} onValidChange={invalid.track('trial_days')} integer min={1} max={90} suffix="days" />
        </Row>
        <Row
          label="Ask for a card at sign-up"
          htmlFor="card-at-signup"
          description={draft.card_at_signup ? 'On. Sign-up asks for a card, and the first charge is when the trial ends.' : 'Off. Owners add a card before the trial ends.'}
        >
          <Switch id="card-at-signup" checked={draft.card_at_signup} onCheckedChange={(card_at_signup) => set({ card_at_signup })} />
        </Row>
      </Section>

      <Section id="failed-payments" title="Failed payments" description="What happens when a card is declined. Stripe sends the retries; Sundial suspends." flush>
        <Row label="Retries" htmlFor="retry-attempts" description="How many more times Stripe tries the card, spread across the grace period.">
          <NumberField
            id="retry-attempts"
            value={draft.retry_attempts}
            onChange={(retry_attempts) => set({ retry_attempts })}
            onValidChange={invalid.track('retry_attempts')}
            integer
            max={8}
            suffix={draft.retry_attempts === 1 ? 'time' : 'times'}
          />
        </Row>
        <Row label="Grace period" htmlFor="grace-days" description="How long a past-due workspace keeps working before anything changes.">
          <NumberField id="grace-days" value={draft.grace_days} onChange={(grace_days) => set({ grace_days })} onValidChange={invalid.track('grace_days')} integer max={60} suffix="days" />
        </Row>
        <Row
          label="Suspend when the grace period ends"
          htmlFor="suspend-after-grace"
          description={
            draft.suspend_after_grace
              ? 'On. If every retry fails, the workspace is suspended and the owner gets an email.'
              : 'Off. Past-due workspaces keep working until someone suspends them here.'
          }
        >
          <Switch id="suspend-after-grace" checked={draft.suspend_after_grace} onCheckedChange={(suspend_after_grace) => set({ suspend_after_grace })} />
        </Row>
      </Section>

      <Section id="plan-changes" title="Plan changes" description="How a workspace pays when it changes plan partway through a month." flush>
        <Block>
          <OptionCards label="How plan changes are charged" columns={3} value={draft.proration} onChange={(proration) => set({ proration })} options={PRORATION} />
        </Block>
        <Row label="Email a receipt for every payment" htmlFor="send-receipts" description="Sent to the workspace’s billing email, with the invoice as a PDF.">
          <Switch id="send-receipts" checked={draft.send_receipts} onCheckedChange={(send_receipts) => set({ send_receipts })} />
        </Row>
      </Section>

      <StickySaveBar
        dirty={dirty}
        pending={save.isPending}
        problem={dirty && invalid.any ? 'Fix the highlighted numbers to save.' : null}
        disabled={invalid.any}
        onReset={reset}
        onSave={() => save.mutate({ ...settings, billing: draft })}
      />
    </div>
  )
}

export default function BillingPage() {
  const settings = useSettings()
  return (
    <>
      <PageHeader title="Billing" description="Trials, failed payments and plan changes, for every workspace." />
      <QueryState query={settings}>{(data) => <BillingForm settings={data} />}</QueryState>
    </>
  )
}
