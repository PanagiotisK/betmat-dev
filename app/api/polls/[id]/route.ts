import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import connectDB from '@/lib/mongodb'
import Poll from '@/lib/models/Poll'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const adminUuid = getAdminUuidFromRequest(_req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const { id } = await context.params
    const poll = await Poll.findById(id).lean()
    if (!poll) return NextResponse.json({ success: false, error: 'Poll not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: poll })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch poll' }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  try {
    const adminUuid = getAdminUuidFromRequest(req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const { id } = await context.params
    const body = await req.json()
    const poll = await Poll.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean()
    if (!poll) return NextResponse.json({ success: false, error: 'Poll not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: poll })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update poll' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const adminUuid = getAdminUuidFromRequest(_req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const { id } = await context.params
    await Poll.findByIdAndDelete(id)
    return NextResponse.json({ success: true, message: 'Poll deleted' })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete poll' }, { status: 500 })
  }
}
