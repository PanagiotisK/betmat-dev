import crypto from 'crypto'
import type { NextRequest } from 'next/server'

export type AnalyticsConfigShape = {
  key: 'site'
  enabled: boolean
  trackPageViews: boolean
  trackSessions: boolean
  trackCtaClicks: boolean
  trackPollInteractions: boolean
  trackScrollDepth: boolean
  trackTimeOnPage: boolean
  trackCampaignAttribution: boolean
  suspiciousTrafficEnabled: boolean
  retentionDays: number
  lastRetentionRunAt?: string | Date | null
}

export type AnalyticsEventType =
  | 'session_start'
  | 'pageview'
  | 'heartbeat'
  | 'scroll_depth'
  | 'cta_click'
  | 'poll_vote'
  | 'session_end'

export type CampaignAttribution = {
  source?: string
  medium?: string
  campaign?: string
  term?: string
  content?: string
}

export type AnalyticsTrackPayload = {
  sessionId: string
  visitorId: string
  type: AnalyticsEventType
  path: string
  referrer?: string
  payload?: Record<string, unknown>
  campaign?: CampaignAttribution
}

export const defaultAnalyticsConfig: AnalyticsConfigShape = {
  key: 'site',
  enabled: true,
  trackPageViews: true,
  trackSessions: true,
  trackCtaClicks: true,
  trackPollInteractions: true,
  trackScrollDepth: true,
  trackTimeOnPage: true,
  trackCampaignAttribution: true,
  suspiciousTrafficEnabled: true,
  retentionDays: 90,
  lastRetentionRunAt: null,
}

export function getRequestIp(req: NextRequest) {
  const forwardedFor = req.headers.get('x-forwarded-for')
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim()
  }

  return req.headers.get('x-real-ip') ?? 'unknown'
}

export function getRequestCountry(req: NextRequest) {
  return req.headers.get('x-vercel-ip-country') ?? req.headers.get('cf-ipcountry') ?? 'Unknown'
}

export function getRetentionExpiryDate(retentionDays: number) {
  return new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000)
}

export function hashValue(value: string) {
  const salt = process.env.ANALYTICS_HASH_SALT ?? process.env.ADMIN_UUID ?? 'betmat-analytics'
  return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex')
}

export function buildCampaignAttribution(searchParams: URLSearchParams): CampaignAttribution | undefined {
  const campaign = {
    source: searchParams.get('utm_source') ?? undefined,
    medium: searchParams.get('utm_medium') ?? undefined,
    campaign: searchParams.get('utm_campaign') ?? undefined,
    term: searchParams.get('utm_term') ?? undefined,
    content: searchParams.get('utm_content') ?? undefined,
  }

  return Object.values(campaign).some(Boolean) ? campaign : undefined
}

export function getAnalyticsTypeEnabled(config: AnalyticsConfigShape, type: AnalyticsEventType) {
  if (!config.enabled) {
    return false
  }

  switch (type) {
    case 'pageview':
      return config.trackPageViews
    case 'session_start':
    case 'session_end':
      return config.trackSessions
    case 'cta_click':
      return config.trackCtaClicks
    case 'poll_vote':
      return config.trackPollInteractions
    case 'scroll_depth':
      return config.trackScrollDepth
    case 'heartbeat':
      return config.trackTimeOnPage
  }
}

export function isInternalAnalyticsPath(path: string) {
  return path === '/admin' || path.startsWith('/admin/') || path === '/monitor' || path.startsWith('/monitor/')
}

export function evaluateSuspiciousTraffic(input: {
  pageViews: number
  eventCount: number
  ctaClicks: number
  pollInteractions: number
  engagedTimeMs: number
}) {
  const reasons: string[] = []

  if (input.pageViews >= 80) {
    reasons.push('high_pageview_volume')
  }
  if (input.eventCount >= 200) {
    reasons.push('high_event_volume')
  }
  if (input.ctaClicks >= 25) {
    reasons.push('repeated_cta_clicks')
  }
  if (input.pollInteractions >= 10) {
    reasons.push('repeated_poll_actions')
  }
  if (input.pageViews >= 15 && input.engagedTimeMs < 5000) {
    reasons.push('low_engagement_high_views')
  }

  return {
    isSuspicious: reasons.length > 0,
    reasons,
  }
}