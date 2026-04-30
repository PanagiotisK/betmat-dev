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

const analyticsEventSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    visitorId: { type: String, required: true, index: true },
    visitorHash: { type: String, required: true, index: true },
    ipHash: { type: String, required: true, index: true },
    type: { type: String, required: true, index: true },
    path: { type: String, required: true, index: true },
    referrer: { type: String, default: '', index: true },
    country: { type: String, default: 'Unknown', index: true },
    campaign: { type: campaignSchema, default: undefined },
    payload: { type: Schema.Types.Mixed, default: {} },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true }
)

const AnalyticsEvent = models.AnalyticsEvent || model('AnalyticsEvent', analyticsEventSchema)

export default AnalyticsEvent