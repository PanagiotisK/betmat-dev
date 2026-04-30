import type { AnalyticsEventType, CampaignAttribution } from '@/lib/analytics'

export type AnalyticsClientEventDetail = {
  type: AnalyticsEventType
  path?: string
  payload?: Record<string, unknown>
  campaign?: CampaignAttribution
}

export function dispatchAnalyticsEvent(detail: AnalyticsClientEventDetail) {
  if (typeof window === 'undefined') {
    return
  }

  window.dispatchEvent(new CustomEvent('betmat-analytics', { detail }))
}