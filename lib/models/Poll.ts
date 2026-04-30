import mongoose, { Document, Schema } from 'mongoose'

export interface IPollOption {
  text: string
  votes: number
}

export interface IPoll extends Document {
  question: string
  options: IPollOption[]
  isActive: boolean
  expiresAt?: Date
  createdAt: Date
  updatedAt: Date
}

const PollOptionSchema = new Schema<IPollOption>({
  text:  { type: String, required: true },
  votes: { type: Number, default: 0 },
})

const PollSchema = new Schema<IPoll>(
  {
    question: { type: String, required: true },
    options:  { type: [PollOptionSchema], required: true, validate: [(v: IPollOption[]) => v.length >= 2, 'At least 2 options required'] },
    isActive: { type: Boolean, default: true },
    expiresAt:{ type: Date },
  },
  { timestamps: true }
)

export default mongoose.models.Poll ?? mongoose.model<IPoll>('Poll', PollSchema)
