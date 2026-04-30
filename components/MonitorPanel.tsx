'use client'

import { useEffect, useState } from 'react'
import type { AnalyticsConfigShape } from '@/lib/analytics'
import { defaultAnalyticsConfig } from '@/lib/analytics'

type MonitorPanelProps = {
  adminUuid: string
}

type AnalyticsSummary = {
  days: number
  overview: {
    sessions: number
    uniqueVisitors: number
    pageViews: number
    avgEngagedSeconds: number
    avgScrollDepth: number
    ctaClicks: number
    pollInteractions: number
  }
  topReferrers: Array<{ referrer: string; visits: number }>
  topCountries: Array<{ country: string; sessions: number }>
  funnels: Array<{ label: string; value: number }>
  suspiciousSessions: Array<{
    sessionId: string
    lastPath: string
    pageViews: number
    eventCount: number
    ctaClicks: number
    pollInteractions: number
    country: string
    reasons: string[]
  }>
  campaigns: Array<{ source: string; medium: string; campaign: string; sessions: number; pageViews: number }>
}

export default function MonitorPanel({ adminUuid }: MonitorPanelProps) {
  const [analyticsConfig, setAnalyticsConfig] = useState<AnalyticsConfigShape>(defaultAnalyticsConfig)
  const [analyticsSummary, setAnalyticsSummary] = useState<AnalyticsSummary | null>(null)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function buildAdminHeaders(includeJson = false) {
    return {
      ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
      'x-admin-uuid': adminUuid,
    }
  }

  async function handleResponse(response: Response) {
    const payload = await response.json()
    if (!response.ok || !payload.success) {
      throw new Error(payload.error ?? 'Request failed')
    }
    return payload
  }

  async function loadData() {
    setError(null)
    try {
      const [analyticsConfigRes, analyticsSummaryRes] = await Promise.all([
        fetch('/api/analytics/config', { cache: 'no-store', headers: buildAdminHeaders() }),
        fetch('/api/analytics/summary?days=30', { cache: 'no-store', headers: buildAdminHeaders() }),
      ])
      const analyticsConfigPayload = await handleResponse(analyticsConfigRes)
      const analyticsSummaryPayload = await handleResponse(analyticsSummaryRes)
      setAnalyticsConfig(analyticsConfigPayload.data)
      setAnalyticsSummary(analyticsSummaryPayload.data)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load analytics data')
    }
  }

  useEffect(() => {
    void loadData()
  }, [adminUuid])

  function updateAnalyticsConfig<K extends keyof AnalyticsConfigShape>(key: K, value: AnalyticsConfigShape[K]) {
    setAnalyticsConfig((current) => ({ ...current, [key]: value }))
  }

  async function saveAnalyticsSettings() {
    setBusyAction('save-analytics')
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch('/api/analytics/config', {
        method: 'PUT',
        headers: buildAdminHeaders(true),
        body: JSON.stringify(analyticsConfig),
      })
      const result = await handleResponse(response)
      setAnalyticsConfig(result.data)
      setSuccess('Analytics settings updated.')
      await loadData()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to update analytics settings')
    } finally {
      setBusyAction(null)
    }
  }

  async function refreshAnalyticsSummary() {
    setBusyAction('refresh-analytics')
    setError(null)
    setSuccess(null)
    try {
      const response = await fetch('/api/analytics/summary?days=30', { cache: 'no-store', headers: buildAdminHeaders() })
      const result = await handleResponse(response)
      setAnalyticsSummary(result.data)
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Failed to refresh analytics summary')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <main className="min-h-screen bg-brand-bg px-4 py-24 text-white">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-purple">Monitor View</p>
              <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">
                Watch <span className="text-brand-accent">Traffic</span> & <span className="text-brand-purple">Signals</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-brand-muted md:text-base">
                Self-hosted page views, sessions, engagement, attribution, funnel signals and suspicious traffic live here under the dedicated monitoring workspace.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Tracking" value={analyticsConfig.enabled ? 'On' : 'Off'} accent="purple" />
              <StatCard label="Sessions" value={String(analyticsSummary?.overview.sessions ?? 0)} accent="blue" />
              <StatCard label="Views" value={String(analyticsSummary?.overview.pageViews ?? 0)} accent="green" />
              <StatCard label="Visitors" value={String(analyticsSummary?.overview.uniqueVisitors ?? 0)} accent="gold" />
            </div>
          </div>
          {(error || success) && (
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <div className={`rounded-2xl border px-4 py-3 text-sm ${error ? 'border-red-500/30 bg-red-500/10 text-red-200' : 'border-brand-green/30 bg-brand-green/10 text-brand-green'}`}>
                {error ?? success}
              </div>
            </div>
          )}
          <div className="mt-6 rounded-2xl border border-brand-border bg-brand-bg p-5 text-sm text-brand-muted">
            This route is UI-only separation. The capture pipeline, Mongo models and analytics APIs stay unchanged, so moving monitoring out of admin does not affect live tracking.
          </div>
        </section>

        <AnalyticsSection
          config={analyticsConfig}
          summary={analyticsSummary}
          onToggle={updateAnalyticsConfig}
          onSave={() => void saveAnalyticsSettings()}
          onRefresh={() => void refreshAnalyticsSummary()}
          isSaving={busyAction === 'save-analytics'}
          isRefreshing={busyAction === 'refresh-analytics'}
        />
      </div>
    </main>
  )
}

function StatCard({ accent, label, value }: { accent: 'gold' | 'blue' | 'green' | 'purple'; label: string; value: string }) {
  const accentClass = {
    gold: 'border-brand-gold/30 bg-brand-gold/10 text-brand-gold',
    blue: 'border-brand-blue/30 bg-brand-blue/10 text-brand-blue',
    green: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
    purple: 'border-brand-purple/30 bg-brand-purple/10 text-brand-purple',
  }[accent]

  return (
    <div className={`rounded-2xl border px-4 py-3 ${accentClass}`}>
      <div className="font-display text-3xl font-black">{value}</div>
      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em]">{label}</div>
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return <div className="rounded-2xl border border-dashed border-brand-border px-5 py-10 text-center text-sm text-brand-muted">{label}</div>
}

function AnalyticsSection({
  config,
  summary,
  onToggle,
  onSave,
  onRefresh,
  isSaving,
  isRefreshing,
}: {
  config: AnalyticsConfigShape
  summary: AnalyticsSummary | null
  onToggle: <K extends keyof AnalyticsConfigShape>(key: K, value: AnalyticsConfigShape[K]) => void
  onSave: () => void
  onRefresh: () => void
  isSaving: boolean
  isRefreshing: boolean
}) {
  return (
    <section className="space-y-8">
      <div className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-purple">Analytics Control</p>
            <h2 className="mt-2 font-display text-3xl font-black">First-Party Tracking</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-brand-muted">
              This day-1 implementation keeps everything in your own MongoDB stack: page views, sessions, CTA clicks, poll interactions, scroll depth, engaged time, attribution, referrers, countries, funnel signals and suspicious traffic heuristics.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="rounded-full border border-brand-border px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-muted transition hover:border-brand-purple hover:text-white disabled:opacity-50"
            >
              {isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="rounded-full bg-brand-accent px-5 py-3 text-sm font-black uppercase tracking-[0.18em] text-brand-bg transition hover:shadow-glow-green disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Analytics'}
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ToggleCard label="Master Switch" description="Disable all client tracking calls instantly." checked={config.enabled} onChange={(value) => onToggle('enabled', value)} />
          <ToggleCard label="Page Views" description="Track route views for traffic and funnels." checked={config.trackPageViews} onChange={(value) => onToggle('trackPageViews', value)} />
          <ToggleCard label="Sessions" description="Create self-hosted session-level summaries." checked={config.trackSessions} onChange={(value) => onToggle('trackSessions', value)} />
          <ToggleCard label="CTA Clicks" description="Measure VIP, free and other high-intent actions." checked={config.trackCtaClicks} onChange={(value) => onToggle('trackCtaClicks', value)} />
          <ToggleCard label="Poll Interactions" description="Track poll votes as engagement and funnel signals." checked={config.trackPollInteractions} onChange={(value) => onToggle('trackPollInteractions', value)} />
          <ToggleCard label="Scroll Depth" description="Capture 25/50/75/100% depth milestones." checked={config.trackScrollDepth} onChange={(value) => onToggle('trackScrollDepth', value)} />
          <ToggleCard label="Time On Page" description="Use heartbeats to estimate engaged time." checked={config.trackTimeOnPage} onChange={(value) => onToggle('trackTimeOnPage', value)} />
          <ToggleCard label="Campaign Attribution" description="Store UTM source, medium, campaign, term and content." checked={config.trackCampaignAttribution} onChange={(value) => onToggle('trackCampaignAttribution', value)} />
          <ToggleCard label="Suspicious Traffic" description="Flag abnormal sessions with simple day-1 heuristics." checked={config.suspiciousTrafficEnabled} onChange={(value) => onToggle('suspiciousTrafficEnabled', value)} />
        </div>

        <div className="mt-6 rounded-2xl border border-brand-border bg-brand-bg p-5 text-sm text-brand-muted">
          Retention is enforced at the database level with a 90-day TTL expiry on raw events and session summaries, so old analytics data rolls off automatically.
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Sessions" value={String(summary?.overview.sessions ?? 0)} accent="purple" />
        <StatCard label="Visitors" value={String(summary?.overview.uniqueVisitors ?? 0)} accent="blue" />
        <StatCard label="Page Views" value={String(summary?.overview.pageViews ?? 0)} accent="green" />
        <StatCard label="Avg Engaged" value={`${summary?.overview.avgEngagedSeconds ?? 0}s`} accent="gold" />
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <AnalyticsListCard
          eyebrow="Traffic Sources"
          title="Top Referrers"
          emptyLabel="No referrer data yet."
          rows={(summary?.topReferrers ?? []).map((item) => ({ label: item.referrer, value: String(item.visits) }))}
        />
        <AnalyticsListCard
          eyebrow="Geography"
          title="Top Countries"
          emptyLabel="No country data yet."
          rows={(summary?.topCountries ?? []).map((item) => ({ label: item.country, value: String(item.sessions) }))}
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <AnalyticsListCard
          eyebrow="Funnels"
          title="Conversion Signals"
          emptyLabel="No funnel data yet."
          rows={(summary?.funnels ?? []).map((item) => ({ label: item.label, value: String(item.value) }))}
        />
        <AnalyticsListCard
          eyebrow="Campaigns"
          title="UTM Attribution"
          emptyLabel="No campaign-tagged sessions yet."
          rows={(summary?.campaigns ?? []).map((item) => ({
            label: `${item.source} / ${item.medium} / ${item.campaign}`,
            value: `${item.sessions} sessions · ${item.pageViews} views`,
          }))}
        />
      </div>

      <div className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-300">Suspicious Traffic</p>
        <h3 className="mt-2 font-display text-3xl font-black">Flagged Sessions</h3>
        <div className="mt-6 space-y-4">
          {(summary?.suspiciousSessions ?? []).map((session) => (
            <div key={session.sessionId} className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm font-bold text-white">{session.lastPath}</p>
                  <p className="mt-1 text-xs text-red-100/80">{session.sessionId}</p>
                  <p className="mt-3 text-sm text-brand-muted">{session.country} · {session.pageViews} page views · {session.eventCount} events · {session.ctaClicks} CTA clicks · {session.pollInteractions} poll actions</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {session.reasons.map((reason) => (
                    <span key={reason} className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-red-200">
                      {reason.replaceAll('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {(summary?.suspiciousSessions.length ?? 0) === 0 && <EmptyState label="No suspicious sessions detected in the current window." />}
        </div>
      </div>
    </section>
  )
}

function ToggleCard({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="rounded-2xl border border-brand-border bg-brand-bg p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-white">{label}</p>
          <p className="mt-2 text-sm leading-6 text-brand-muted">{description}</p>
        </div>
        <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-5 w-5 accent-[#6BFFB3]" />
      </div>
    </label>
  )
}

function AnalyticsListCard({
  eyebrow,
  title,
  rows,
  emptyLabel,
}: {
  eyebrow: string
  title: string
  rows: Array<{ label: string; value: string }>
  emptyLabel: string
}) {
  return (
    <section className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-purple">{eyebrow}</p>
      <h3 className="mt-2 font-display text-3xl font-black">{title}</h3>
      <div className="mt-6 space-y-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-bg px-4 py-3">
            <span className="text-sm text-white">{row.label}</span>
            <span className="text-sm font-bold text-brand-accent">{row.value}</span>
          </div>
        ))}
        {rows.length === 0 && <EmptyState label={emptyLabel} />}
      </div>
    </section>
  )
}