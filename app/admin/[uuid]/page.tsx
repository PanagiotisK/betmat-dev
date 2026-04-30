import AdminPanel from '@/components/AdminPanel'
import { getUnauthenticatedError, isValidAdminUuid } from '@/lib/adminAuth'

type AdminPageProps = {
  params: Promise<{ uuid: string }>
}

export default async function AdminUuidPage({ params }: AdminPageProps) {
  const { uuid } = await params

  if (!isValidAdminUuid(uuid)) {
    return (
      <main className="min-h-screen bg-brand-bg px-4 py-24 text-white">
        <div className="mx-auto flex max-w-2xl items-center justify-center">
          <div className="w-full rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center shadow-card">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-300">Admin View</p>
            <h1 className="mt-4 font-display text-4xl font-black text-white">{getUnauthenticatedError()}</h1>
            <p className="mt-3 text-sm text-red-100/80 md:text-base">
              Provide a valid admin UUID in the admin URL path to access this page.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return <AdminPanel adminUuid={uuid} />
}