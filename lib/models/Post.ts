import mongoose, { Document, Schema } from 'mongoose'

export interface IPost extends Document {
  title: string
  slug: string
  excerpt: string
  content: string
  category: 'football' | 'basketball' | 'tennis' | 'general'
  imageUrl?: string
  odds?: string
  result?: 'win' | 'loss' | 'pending'
  isPinned: boolean
  publishedAt: Date
  createdAt: Date
  updatedAt: Date
}

const PostSchema = new Schema<IPost>(
  {
    title:      { type: String, required: true },
    slug:       { type: String, required: true, unique: true },
    excerpt:    { type: String, required: true },
    content:    { type: String, required: true },
    category:   { type: String, enum: ['football', 'basketball', 'tennis', 'general'], default: 'general' },
    imageUrl:   { type: String },
    odds:       { type: String },
    result:     { type: String, enum: ['win', 'loss', 'pending'], default: 'pending' },
    isPinned:   { type: Boolean, default: false },
    publishedAt:{ type: Date, default: Date.now },
  },
  { timestamps: true }
)

PostSchema.index({ category: 1 })
PostSchema.index({ publishedAt: -1 })

export default mongoose.models.Post ?? mongoose.model<IPost>('Post', PostSchema)
