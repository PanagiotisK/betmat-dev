import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import connectDB from '@/lib/mongodb'
import Poll from '@/lib/models/Poll'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const includeAll = searchParams.get('includeAll') === 'true'

    if (includeAll && !isValidAdminUuid(getAdminUuidFromRequest(req))) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const limit = parseInt(searchParams.get('limit') ?? (includeAll ? '50' : '5'))
    const filter = includeAll ? {} : { isActive: true }
    const polls = await Poll.find(filter).sort({ createdAt: -1 }).limit(limit).lean()
    return NextResponse.json({ success: true, data: polls })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch polls' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const adminUuid = getAdminUuidFromRequest(req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const body = await req.json()
    const poll = await Poll.create(body)
    return NextResponse.json({ success: true, data: poll }, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create poll'
    return NextResponse.json({ success: false, error: message }, { status: 400 })
  }
}
