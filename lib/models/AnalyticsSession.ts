import { Schema, model, models } from 'mongoose'

const campaignSchema = new Schema(
  {
    source: String,
    medium: String,
    campaign: String,
    term: String,
    content: String,
  },
  { _id: false }
)

const analyticsSessionSchema = new Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    visitorId: { type: String, required: true, index: true },
    visitorHash: { type: String, required: true, index: true },
    ipHash: { type: String, required: true, index: true },
    country: { type: String, default: 'Unknown', index: true },
    referrer: { type: String, default: '' },
    landingPath: { type: String, default: '/' },
    lastPath: { type: String, default: '/' },
    campaign: { type: campaignSchema, default: undefined },
    pageViews: { type: Number, default: 0 },
    eventCount: { type: Number, default: 0 },
    ctaClicks: { type: Number, default: 0 },
    pollInteractions: { type: Number, default: 0 },
    engagedTimeMs: { type: Number, default: 0 },
    maxScrollDepth: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now, index: true },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    isSuspicious: { type: Boolean, default: false, index: true },
    suspiciousReasons: { type: [String], default: [] },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
)

const AnalyticsSession = models.AnalyticsSession || model('AnalyticsSession', analyticsSessionSchema)

export default AnalyticsSession