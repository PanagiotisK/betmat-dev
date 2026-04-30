import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'

export async function GET(req: NextRequest) {
  try {
    const adminUuid = getAdminUuidFromRequest(req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') ?? '10')
    const page = parseInt(searchParams.get('page') ?? '1')

    const filter = category ? { category } : {}
    const skip = (page - 1) * limit

    const [posts, total] = await Promise.all([
      Post.find(filter).sort({ isPinned: -1, publishedAt: -1 }).skip(skip).limit(limit).lean(),
      Post.countDocuments(filter),
    ])

    return NextResponse.json({ success: true, data: posts, total, page, limit })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch posts' }, { status: 500 })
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
    if (!body.slug) {
      body.slug = body.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
    }
    const post = await Post.create(body)
    return NextResponse.json({ success: true, data: post }, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create post'
    return NextResponse.json({ success: false, error: message }, { status: 400 })
  }
}
