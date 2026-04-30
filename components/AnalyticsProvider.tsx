'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { AnalyticsConfigShape, AnalyticsTrackPayload, CampaignAttribution } from '@/lib/analytics'
import { buildCampaignAttribution, defaultAnalyticsConfig, isInternalAnalyticsPath } from '@/lib/analytics'

const HEARTBEAT_MS = 15000
const SCROLL_MILESTONES = [25, 50, 75, 100]

function getOrCreateStorageValue(key: string, storage: Storage) {
  const existing = storage.getItem(key)
  if (existing) {
    return existing
  }

  const created = crypto.randomUUID()
  storage.setItem(key, created)
  return created
}

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <AnalyticsTracker />
      </Suspense>
    </>
  )
}

function AnalyticsTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [config, setConfig] = useState<AnalyticsConfigShape>(defaultAnalyticsConfig)
  const sessionIdRef = useRef<string>('')
  const visitorIdRef = useRef<string>('')
  const lastTrackedPathRef = useRef<string>('')
  const pageEnterRef = useRef<number>(Date.now())

  const currentPath = useMemo(() => {
    const query = searchParams.toString()
    return query ? `${pathname}?${query}` : pathname
  }, [pathname, searchParams])

  const currentCampaign = useMemo<CampaignAttribution | undefined>(() => buildCampaignAttribution(new URLSearchParams(searchParams.toString())), [searchParams])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    visitorIdRef.current = getOrCreateStorageValue('betmat-visitor-id', window.localStorage)
    sessionIdRef.current = getOrCreateStorageValue('betmat-session-id', window.sessionStorage)
  }, [])

  useEffect(() => {
    let cancelled = false

    const loadConfig = async () => {
      try {
        const response = await fetch('/api/analytics/config', { cache: 'no-store' })
        const payload = await response.json()
        if (!cancelled && response.ok && payload.success) {
          setConfig(payload.data)
        }
      } catch {
        if (!cancelled) {
          setConfig(defaultAnalyticsConfig)
        }
      }
    }

    void loadConfig()

    return () => {
      cancelled = true
    }
  }, [])

  async function sendEvent(event: Omit<AnalyticsTrackPayload, 'sessionId' | 'visitorId'>) {
    if (
      typeof window === 'undefined' ||
      !config.enabled ||
      !sessionIdRef.current ||
      !visitorIdRef.current ||
      isInternalAnalyticsPath(event.path)
    ) {
      return
    }

    const payload: AnalyticsTrackPayload = {
      ...event,
      sessionId: sessionIdRef.current,
      visitorId: visitorIdRef.current,
    }

    try {
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      })
    } catch {
      // Best effort only.
    }
  }

  useEffect(() => {
    if (!config.enabled || !visitorIdRef.current || !sessionIdRef.current || !currentPath || isInternalAnalyticsPath(currentPath)) {
      return
    }

    pageEnterRef.current = Date.now()

    if (!window.sessionStorage.getItem('betmat-session-started') && config.trackSessions) {
      window.sessionStorage.setItem('betmat-session-started', '1')
      void sendEvent({ type: 'session_start', path: currentPath, referrer: document.referrer, campaign: currentCampaign })
    }

    if (config.trackPageViews && lastTrackedPathRef.current !== currentPath) {
      void sendEvent({ type: 'pageview', path: currentPath, referrer: document.referrer, campaign: currentCampaign })
      lastTrackedPathRef.current = currentPath
    }
  }, [config.enabled, config.trackPageViews, config.trackSessions, currentCampaign, currentPath])

  useEffect(() => {
    if (!config.enabled || !config.trackTimeOnPage || isInternalAnalyticsPath(currentPath)) {
      return
    }

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void sendEvent({ type: 'heartbeat', path: currentPath, payload: { engagedMs: HEARTBEAT_MS } })
      }
    }, HEARTBEAT_MS)

    const handlePageHide = () => {
      const engagedMs = Math.max(0, Date.now() - pageEnterRef.current)
      void sendEvent({ type: 'session_end', path: currentPath, payload: { engagedMs } })
    }

    window.addEventListener('pagehide', handlePageHide)

    return () => {
      window.clearInterval(intervalId)
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [config.enabled, config.trackTimeOnPage, currentPath])

  useEffect(() => {
    if (!config.enabled || !config.trackScrollDepth || isInternalAnalyticsPath(currentPath)) {
      return
    }

    const tracked = new Set<number>()

    const handleScroll = () => {
      const maxScrollable = document.documentElement.scrollHeight - window.innerHeight
      if (maxScrollable <= 0) {
        return
      }

      const depth = Math.round((window.scrollY / maxScrollable) * 100)
      SCROLL_MILESTONES.forEach((milestone) => {
        if (depth >= milestone && !tracked.has(milestone)) {
          tracked.add(milestone)
          void sendEvent({ type: 'scroll_depth', path: currentPath, payload: { depth: milestone } })
        }
      })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [config.enabled, config.trackScrollDepth, currentPath])

  useEffect(() => {
    if (!config.enabled || !config.trackCtaClicks || isInternalAnalyticsPath(currentPath)) {
      return
    }

    const handleClick = (event: Event) => {
      const target = event.target as HTMLElement | null
      const element = target?.closest<HTMLElement>('[data-analytics-id]')
      if (!element) {
        return
      }

      void sendEvent({
        type: 'cta_click',
        path: currentPath,
        payload: {
          analyticsId: element.dataset.analyticsId,
          analyticsLabel: element.dataset.analyticsLabel ?? element.textContent?.trim() ?? '',
          href: element instanceof HTMLAnchorElement ? element.href : undefined,
        },
      })
    }

    const handleCustomEvent = (event: Event) => {
      const customEvent = event as CustomEvent<{ type: AnalyticsTrackPayload['type']; path?: string; payload?: Record<string, unknown>; campaign?: CampaignAttribution }>
      void sendEvent({
        type: customEvent.detail.type,
        path: customEvent.detail.path ?? currentPath,
        payload: customEvent.detail.payload,
        campaign: customEvent.detail.campaign,
      })
    }

    document.addEventListener('click', handleClick)
    window.addEventListener('betmat-analytics', handleCustomEvent as EventListener)

    return () => {
      document.removeEventListener('click', handleClick)
      window.removeEventListener('betmat-analytics', handleCustomEvent as EventListener)
    }
  }, [config.enabled, config.trackCtaClicks, currentPath])

  return null
}