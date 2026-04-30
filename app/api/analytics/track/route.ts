import { NextRequest, NextResponse } from 'next/server'
import {
  defaultAnalyticsConfig,
  evaluateSuspiciousTraffic,
  getAnalyticsTypeEnabled,
  getRequestCountry,
  getRequestIp,
  getRetentionExpiryDate,
  hashValue,
  isInternalAnalyticsPath,
  type AnalyticsConfigShape,
  type AnalyticsTrackPayload,
} from '@/lib/analytics'
import connectDB from '@/lib/mongodb'
import AnalyticsConfig from '@/lib/models/AnalyticsConfig'
import AnalyticsEvent from '@/lib/models/AnalyticsEvent'
import AnalyticsSession from '@/lib/models/AnalyticsSession'

export async function POST(req: NextRequest) {
  try {
    await connectDB()

    const body = await req.json() as AnalyticsTrackPayload
    const storedConfig = await AnalyticsConfig.findOne({ key: 'site' }).lean<Partial<AnalyticsConfigShape> | null>()
    const config: AnalyticsConfigShape = {
      ...defaultAnalyticsConfig,
      ...(storedConfig ?? {}),
      key: 'site',
    }

    if (!getAnalyticsTypeEnabled(config, body.type)) {
      return NextResponse.json({ success: true, skipped: true })
    }

    if (isInternalAnalyticsPath(body.path)) {
      return NextResponse.json({ success: true, skipped: true })
    }

    const ip = getRequestIp(req)
    const ipHash = hashValue(ip)
    const visitorHash = hashValue(`${ip}:${req.headers.get('user-agent') ?? ''}:${body.visitorId}`)
    const country = getRequestCountry(req)
    const expiresAt = getRetentionExpiryDate(config.retentionDays)
    const now = new Date()

    await AnalyticsEvent.create({
      sessionId: body.sessionId,
      visitorId: body.visitorId,
      visitorHash,
      ipHash,
      type: body.type,
      path: body.path,
      referrer: body.referrer ?? '',
      country,
      campaign: config.trackCampaignAttribution ? body.campaign : undefined,
      payload: body.payload ?? {},
      expiresAt,
      createdAt: now,
      updatedAt: now,
    })

    const session = await AnalyticsSession.findOne({ sessionId: body.sessionId })
    const engagedMs = typeof body.payload?.engagedMs === 'number' ? body.payload.engagedMs : 0
    const depth = typeof body.payload?.depth === 'number' ? body.payload.depth : 0

    const sessionDoc = session ?? new AnalyticsSession({
      sessionId: body.sessionId,
      visitorId: body.visitorId,
      visitorHash,
      ipHash,
      country,
      referrer: body.referrer ?? '',
      landingPath: body.path,
      lastPath: body.path,
      campaign: config.trackCampaignAttribution ? body.campaign : undefined,
      startedAt: now,
      lastSeenAt: now,
      expiresAt,
    })

    sessionDoc.visitorId = body.visitorId
    sessionDoc.visitorHash = visitorHash
    sessionDoc.ipHash = ipHash
    sessionDoc.country = country
    sessionDoc.lastPath = body.path
    sessionDoc.lastSeenAt = now
    sessionDoc.expiresAt = expiresAt
    if (!sessionDoc.referrer && body.referrer) {
      sessionDoc.referrer = body.referrer
    }
    if (!sessionDoc.campaign && config.trackCampaignAttribution && body.campaign) {
      sessionDoc.campaign = body.campaign
    }

    sessionDoc.eventCount += 1
    sessionDoc.engagedTimeMs += engagedMs
    sessionDoc.maxScrollDepth = Math.max(sessionDoc.maxScrollDepth ?? 0, depth)

    if (body.type === 'pageview') {
      sessionDoc.pageViews += 1
    }
    if (body.type === 'cta_click') {
      sessionDoc.ctaClicks += 1
    }
    if (body.type === 'poll_vote') {
      sessionDoc.pollInteractions += 1
    }

    if (config.suspiciousTrafficEnabled) {
      const suspicious = evaluateSuspiciousTraffic({
        pageViews: sessionDoc.pageViews,
        eventCount: sessionDoc.eventCount,
        ctaClicks: sessionDoc.ctaClicks,
        pollInteractions: sessionDoc.pollInteractions,
        engagedTimeMs: sessionDoc.engagedTimeMs,
      })
      sessionDoc.isSuspicious = suspicious.isSuspicious
      sessionDoc.suspiciousReasons = suspicious.reasons
    }

    await sessionDoc.save()

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to track analytics event'
    return NextResponse.json({ success: false, error: message }, { status: 400 })
  }
}