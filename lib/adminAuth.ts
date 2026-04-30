import type { NextRequest } from 'next/server'

export function isValidAdminUuid(uuid: string | null | undefined) {
  const expectedAdminUuid = process.env.ADMIN_UUID

  if (!expectedAdminUuid) {
    return false
  }

  return uuid === expectedAdminUuid
}

export function getUnauthenticatedError() {
  return 'Unauthenticated user'
}

export function getAdminUuidFromRequest(req: NextRequest) {
  return req.headers.get('x-admin-uuid') ?? req.nextUrl.searchParams.get('uuid')
}