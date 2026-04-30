import { Schema, model, models } from 'mongoose'

const localizedTextSchema = new Schema(
  {
    el: { type: String, required: true },
    en: { type: String, required: true },
  },
  { _id: false }
)

const heroMetricSchema = new Schema(
  {
    value: { type: String, required: true },
    label: { type: localizedTextSchema, required: true },
  },
  { _id: false }
)

const heroMatchSchema = new Schema(
  {
    match: { type: String, required: true },
    tip: { type: localizedTextSchema, required: true },
    odd: { type: String, required: true },
  },
  { _id: false }
)

const statsCardSchema = new Schema(
  {
    value: { type: Number, required: true },
    suffix: { type: String, required: true },
    label: { type: localizedTextSchema, required: true },
    icon: { type: String, required: true },
    color: { type: String, required: true },
  },
  { _id: false }
)

const serviceSchema = new Schema(
  {
    icon: { type: String, required: true },
    title: { type: localizedTextSchema, required: true },
    description: { type: localizedTextSchema, required: true },
    features: {
      el: [{ type: String, required: true }],
      en: [{ type: String, required: true }],
    },
    href: { type: String, required: true },
  },
  { _id: false }
)

const recentSummarySchema = new Schema(
  {
    label: { type: localizedTextSchema, required: true },
    val: { type: String, required: true },
    sub: { type: String, required: true },
  },
  { _id: false }
)

const recentTipSchema = new Schema(
  {
    sport: { type: String, required: true },
    tag: { type: String, required: true },
    title: { type: String, required: true },
    odds: { type: String, required: true },
    result: { type: String, enum: ['WIN', 'LOSS'], required: true },
    date: { type: localizedTextSchema, required: true },
  },
  { _id: false }
)

const siteContentSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    tickerItems: { type: [localizedTextSchema], default: [] },
    heroMetrics: { type: [heroMetricSchema], default: [] },
    heroMatches: { type: [heroMatchSchema], default: [] },
    statsCards: { type: [statsCardSchema], default: [] },
    services: { type: [serviceSchema], default: [] },
    serviceBrands: { type: [String], default: [] },
    recentSummary: { type: [recentSummarySchema], default: [] },
    recentTips: { type: [recentTipSchema], default: [] },
  },
  { timestamps: true }
)

const SiteContent = models.SiteContent || model('SiteContent', siteContentSchema)

export default SiteContent