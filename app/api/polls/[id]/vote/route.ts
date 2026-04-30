import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Poll from '@/lib/models/Poll'

type RouteContext = { params: Promise<{ id: string }> }

export async function POST(req: NextRequest, context: RouteContext) {
  try {
    await connectDB()
    const { id } = await context.params
    const { optionIndex } = await req.json()

    if (typeof optionIndex !== 'number') {
      return NextResponse.json({ success: false, error: 'optionIndex is required' }, { status: 400 })
    }

    const poll = await Poll.findById(id)
    if (!poll) return NextResponse.json({ success: false, error: 'Poll not found' }, { status: 404 })
    if (!poll.isActive) return NextResponse.json({ success: false, error: 'Poll is closed' }, { status: 400 })
    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return NextResponse.json({ success: false, error: 'Invalid option index' }, { status: 400 })
    }

    poll.options[optionIndex].votes += 1
    poll.markModified('options')
    await poll.save()

    return NextResponse.json({ success: true, data: poll })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to submit vote' }, { status: 500 })
  }
}
