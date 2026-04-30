import { NextRequest, NextResponse } from 'next/server'
import { getAdminUuidFromRequest, getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'
import connectDB from '@/lib/mongodb'
import Post from '@/lib/models/Post'

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const adminUuid = getAdminUuidFromRequest(_req)

    if (!isValidAdminUuid(adminUuid)) {
      return NextResponse.json({ success: false, error: getUnauthenticatedError() }, { status: 401 })
    }

    await connectDB()
    const { id } = await context.params
    const post = await Post.findById(id).lean()
    if (!post) return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: post })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch post' }, { status: 500 })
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
    const post = await Post.findByIdAndUpdate(id, body, { new: true, runValidators: true }).lean()
    if (!post) return NextResponse.json({ success: false, error: 'Post not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: post })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to update post' }, { status: 500 })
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
    await Post.findByIdAndDelete(id)
    return NextResponse.json({ success: true, message: 'Post deleted' })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete post' }, { status: 500 })
  }
}
