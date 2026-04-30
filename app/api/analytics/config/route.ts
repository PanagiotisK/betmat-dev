import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import { defaultAnalyticsConfig } from '@/lib/analytics'
import connectDB from '@/lib/mongodb'
import AnalyticsConfig from '@/lib/models/AnalyticsConfig'

export async function GET() {
  try {
    await connectDB()
    const config = await AnalyticsConfig.findOne({ key: 'site' }).lean()
    return NextResponse.json({ success: true, data: config ?? defaultAnalyticsConfig })
  } catch {
    return NextResponse.json({ success: true, data: defaultAnalyticsConfig })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const adminUuid = getAdminUuidFromRequest(req)
    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const body = await req.json()
    const config = await AnalyticsConfig.findOneAndUpdate(
      { key: 'site' },
      { $set: { ...body, key: 'site' } },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    ).lean()

    return NextResponse.json({ success: true, data: config })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update analytics config'
    return NextResponse.json({ success: false, error: message }, { status: 400 })
  }
}