import { Schema, model, models } from 'mongoose'

const analyticsConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    enabled: { type: Boolean, default: true },
    trackPageViews: { type: Boolean, default: true },
    trackSessions: { type: Boolean, default: true },
    trackCtaClicks: { type: Boolean, default: true },
    trackPollInteractions: { type: Boolean, default: true },
    trackScrollDepth: { type: Boolean, default: true },
    trackTimeOnPage: { type: Boolean, default: true },
    trackCampaignAttribution: { type: Boolean, default: true },
    suspiciousTrafficEnabled: { type: Boolean, default: true },
    retentionDays: { type: Number, default: 90 },
    lastRetentionRunAt: { type: Date, default: null },
  },
  { timestamps: true }
)

const AnalyticsConfig = models.AnalyticsConfig || model('AnalyticsConfig', analyticsConfigSchema)

export default AnalyticsConfig