import { Button, CopyButton, Mono, PageHeader, QueryState, Row, SecretSection, SkeletonRows, Spinner, toast, usd } from 'admin-kit'
import type { ReactNode } from 'react'
import { useCheckConnection, useClearSecret, useIntegrations, useSetSecret } from '@/api/hooks'
import type { IntegrationStatus, SecretName } from '@/api/types'

const WEBHOOK_URL = 'https://api.sundial.example/hooks/stripe'

const link = (href: string, text: string) => (
  <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
    {text}
  </a>
)

// Each service's wording: what it does, where to get a key, and what the key looks like.
const SERVICES: Record<SecretName, { title: string; description: string; placeholder: string; keyLabel: string; noun?: string; where: ReactNode }> = {
  stripe: {
    title: 'Stripe',
    description: 'Charges cards, sends invoices and runs the retries for failed payments.',
    placeholder: 'rk_live_…',
    keyLabel: 'Restricted key',
    where: <>Create a restricted key with write access to customers, subscriptions and refunds at {link('https://dashboard.stripe.com/apikeys', 'dashboard.stripe.com/apikeys')}.</>,
  },
  postmark: {
    title: 'Postmark',
    description: 'Sends receipts, billing emails and staff invites.',
    placeholder: 'Server API token',
    keyLabel: 'Server token',
    where: <>Copy the server API token from the transactional stream at {link('https://account.postmarkapp.com/servers', 'account.postmarkapp.com/servers')}.</>,
  },
  openrouter: {
    title: 'OpenRouter',
    description: 'Runs the models that draft replies. Models and limits are on the Assistant page.',
    placeholder: 'sk-or-v1-…',
    keyLabel: 'API key',
    where: <>Create a key at {link('https://openrouter.ai/settings/keys', 'openrouter.ai/settings/keys')}. Give it a credit limit there too.</>,
  },
  slack: {
    title: 'Slack',
    description: 'Posts failed payments and new suspensions to the billing channel.',
    placeholder: 'https://hooks.slack.com/services/…',
    keyLabel: 'Webhook URL',
    noun: 'webhook URL',
    where: <>Add an incoming webhook to the channel at {link('https://api.slack.com/apps', 'api.slack.com/apps')} and paste its URL.</>,
  },
}

const statusWords = (s: IntegrationStatus) =>
  s.source === 'portal' ? { label: 'Set here', tone: 'ok' as const } : s.source === 'environment' ? { label: 'Environment variable', tone: 'info' as const } : { label: 'Not set', tone: 'warn' as const }

function CheckRow({ name }: { name: SecretName }) {
  const check = useCheckConnection(name)
  const run = () =>
    check.mutate(undefined, {
      onSuccess: (r) => {
        if (!r.ok) return void toast.error(r.error ?? `${SERVICES[name].title} did not accept the key.`)
        const spend = r.usage_usd != null ? ` ${usd(r.usage_usd)} used${r.limit_usd ? ` of ${usd(r.limit_usd)}` : ''}.` : ''
        toast.success(`Connected${r.label ? ` as “${r.label}”` : ''}.${spend}`)
      },
    })
  return (
    <Row label="Connection" description={`Asks ${SERVICES[name].title} whether the key works.`}>
      <Button variant="outline" onClick={run} disabled={check.isPending}>
        {check.isPending && <Spinner data-icon="inline-start" />}
        Check connection
      </Button>
    </Row>
  )
}

function Service({ name, status, children }: { name: SecretName; status: IntegrationStatus; children?: ReactNode }) {
  const s = SERVICES[name]
  const noun = s.noun ?? 'key'
  const save = useSetSecret(name, `${s.title} ${noun} saved`)
  const clear = useClearSecret(name, `${s.title} ${noun} removed`)
  return (
    <SecretSection
      title={s.title}
      description={s.description}
      status={status}
      statusWords={statusWords(status)}
      where={s.where}
      placeholder={s.placeholder}
      keyLabel={s.keyLabel}
      noun={noun}
      keyDescription={status.source === 'environment' ? 'Set on the server as STRIPE_KEY. A key saved here takes precedence.' : undefined}
      onSave={(value) => save.mutateAsync(value)}
      onRemove={status.source === 'portal' ? () => clear.mutateAsync() : undefined}
      removeDescription={name === 'stripe' ? 'Sundial goes back to the STRIPE_KEY environment variable.' : undefined}
    >
      {status.configured && <CheckRow name={name} />}
      {children}
    </SecretSection>
  )
}

export default function Integrations() {
  const query = useIntegrations()
  return (
    <>
      <PageHeader
        title="Integrations"
        description="The services Sundial uses. Keys are write-only: once saved, only the last four characters are shown."
      />
      <QueryState query={query} loading={<SkeletonRows rows={4} />}>
        {(data) => (
          <div className="flex flex-col gap-10">
            <Service name="stripe" status={data.stripe}>
              <Row label="Webhook endpoint" description="Paste this into Stripe so payment events reach Sundial.">
                <Mono className="hidden text-muted-foreground md:inline">{WEBHOOK_URL}</Mono>
                <CopyButton value={WEBHOOK_URL} label="Copy URL" />
              </Row>
            </Service>
            <Service name="postmark" status={data.postmark} />
            <Service name="openrouter" status={data.openrouter} />
            <Service name="slack" status={data.slack} />
          </div>
        )}
      </QueryState>
    </>
  )
}
