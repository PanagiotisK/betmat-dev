import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import connectDB from '@/lib/mongodb'
import SiteContent from '@/lib/models/SiteContent'
import { defaultSiteContent } from '@/lib/siteContent'

export async function GET() {
  try {
    await connectDB()
    const content = await SiteContent.findOne({ key: 'homepage' }).lean()
    return NextResponse.json({ success: true, data: content ?? defaultSiteContent })
  } catch {
    return NextResponse.json({ success: true, data: defaultSiteContent })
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
    const content = await SiteContent.findOneAndUpdate(
      { key: 'homepage' },
      { $set: { ...body, key: 'homepage' } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean()

    return NextResponse.json({ success: true, data: content })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update site content'
    return NextResponse.json({ success: false, error: message }, { status: 400 })
  }
}