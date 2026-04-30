import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import { isInternalAnalyticsPath } from '@/lib/analytics'
import connectDB from '@/lib/mongodb'
import AnalyticsEvent from '@/lib/models/AnalyticsEvent'
import AnalyticsSession from '@/lib/models/AnalyticsSession'

export async function GET(req: NextRequest) {
  try {
    const adminUuid = getAdminUuidFromRequest(req)
    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()

    const days = Math.max(1, Math.min(90, parseInt(req.nextUrl.searchParams.get('days') ?? '30')))
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    const publicLandingPathFilter = {
      landingPath: { $not: /^\/admin(?:\/|$)|^\/monitor(?:\/|$)/ },
    }
    const publicEventPathFilter = {
      path: { $not: /^\/admin(?:\/|$)|^\/monitor(?:\/|$)/ },
    }

    const [sessions, uniqueVisitors, topReferrers, topCountries, funnelEvents, campaigns, publicPageViews] = await Promise.all([
      AnalyticsSession.find({ lastSeenAt: { $gte: cutoff }, ...publicLandingPathFilter }).sort({ lastSeenAt: -1 }).limit(50).lean(),
      AnalyticsSession.distinct('visitorHash', { lastSeenAt: { $gte: cutoff }, ...publicLandingPathFilter }),
      AnalyticsSession.aggregate([
        { $match: { lastSeenAt: { $gte: cutoff }, referrer: { $nin: ['', 'direct', null] }, ...publicLandingPathFilter } },
        { $group: { _id: '$referrer', visits: { $sum: 1 } } },
        { $sort: { visits: -1 } },
        { $limit: 10 },
      ]),
      AnalyticsSession.aggregate([
        { $match: { lastSeenAt: { $gte: cutoff }, ...publicLandingPathFilter } },
        { $group: { _id: '$country', sessions: { $sum: 1 } } },
        { $sort: { sessions: -1 } },
        { $limit: 10 },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: cutoff }, type: { $in: ['pageview', 'cta_click', 'poll_vote'] }, ...publicEventPathFilter } },
        { $group: { _id: { type: '$type', analyticsId: '$payload.analyticsId' }, count: { $sum: 1 } } },
      ]),
      AnalyticsSession.aggregate([
        { $match: { lastSeenAt: { $gte: cutoff }, 'campaign.source': { $exists: true, $ne: null }, ...publicLandingPathFilter } },
        {
          $group: {
            _id: {
              source: '$campaign.source',
              medium: '$campaign.medium',
              campaign: '$campaign.campaign',
            },
            sessions: { $sum: 1 },
            pageViews: { $sum: '$pageViews' },
          },
        },
        { $sort: { sessions: -1 } },
        { $limit: 10 },
      ]),
      AnalyticsEvent.countDocuments({ createdAt: { $gte: cutoff }, type: 'pageview', ...publicEventPathFilter }),
    ])

    const totals = sessions.reduce(
      (acc, session) => {
        acc.engagedTimeMs += session.engagedTimeMs ?? 0
        acc.ctaClicks += session.ctaClicks ?? 0
        acc.pollInteractions += session.pollInteractions ?? 0
        acc.scrollDepthAvg += session.maxScrollDepth ?? 0
        return acc
      },
      { pageViews: 0, engagedTimeMs: 0, ctaClicks: 0, pollInteractions: 0, scrollDepthAvg: 0 }
    )

    const suspiciousSessions = sessions
      .filter((session) => session.isSuspicious)
      .slice(0, 10)
      .map((session) => ({
        sessionId: session.sessionId,
        lastPath: session.lastPath,
        pageViews: session.pageViews,
        eventCount: session.eventCount,
        ctaClicks: session.ctaClicks,
        pollInteractions: session.pollInteractions,
        country: session.country,
        reasons: session.suspiciousReasons,
      }))

    const funnelMap = new Map<string, number>()
    funnelEvents.forEach((entry) => {
      const type = entry._id.type
      const analyticsId = entry._id.analyticsId
      const key = type === 'cta_click' && analyticsId ? `cta:${analyticsId}` : type
      funnelMap.set(key, entry.count)
    })

    const anyCtaClicks = [
      'cta:hero-vip',
      'cta:hero-free',
      'cta:navbar-vip',
      'cta:navbar-free',
      'cta:mobile-navbar-vip',
      'cta:mobile-navbar-free',
      'cta:telegram-vip',
      'cta:telegram-free',
      'cta:footer-vip',
      'cta:recent-tips-cta',
    ].reduce((total, key) => total + (funnelMap.get(key) ?? 0), 0)

    const vipClicks = ['cta:hero-vip', 'cta:navbar-vip', 'cta:mobile-navbar-vip', 'cta:telegram-vip', 'cta:footer-vip']
      .reduce((total, key) => total + (funnelMap.get(key) ?? 0), 0)

    const freeClicks = ['cta:hero-free', 'cta:navbar-free', 'cta:mobile-navbar-free', 'cta:telegram-free']
      .reduce((total, key) => total + (funnelMap.get(key) ?? 0), 0)

    return NextResponse.json({
      success: true,
      data: {
        days,
        overview: {
          sessions: sessions.length,
          uniqueVisitors: uniqueVisitors.length,
          pageViews: publicPageViews,
          avgEngagedSeconds: sessions.length ? Math.round(totals.engagedTimeMs / sessions.length / 1000) : 0,
          avgScrollDepth: sessions.length ? Math.round(totals.scrollDepthAvg / sessions.length) : 0,
          ctaClicks: totals.ctaClicks,
          pollInteractions: totals.pollInteractions,
        },
        topReferrers: topReferrers.map((item) => ({ referrer: item._id, visits: item.visits })),
        topCountries: topCountries.map((item) => ({ country: item._id, sessions: item.sessions })),
        funnels: [
          { label: 'Homepage Views', value: funnelMap.get('pageview') ?? 0 },
          { label: 'Any CTA Click', value: anyCtaClicks },
          { label: 'VIP CTA Clicks', value: vipClicks },
          { label: 'Free CTA Clicks', value: freeClicks },
          { label: 'Poll Votes', value: funnelMap.get('poll_vote') ?? 0 },
        ],
        suspiciousSessions,
        campaigns: campaigns.map((campaign) => ({
          source: campaign._id.source ?? 'unknown',
          medium: campaign._id.medium ?? 'unknown',
          campaign: campaign._id.campaign ?? 'unknown',
          sessions: campaign.sessions,
          pageViews: campaign.pageViews,
        })),
      },
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to fetch analytics summary'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}