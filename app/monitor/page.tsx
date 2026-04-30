import { getUnauthenticatedError } from '@/lib/adminAuth'

export default function MonitorPage() {
  return (
    <main className="min-h-screen bg-brand-bg px-4 py-24 text-white">
      <div className="mx-auto flex max-w-2xl items-center justify-center">
        <div className="w-full rounded-3xl border border-red-500/30 bg-red-500/10 p-8 text-center shadow-card">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-300">Monitor View</p>
          <h1 className="mt-4 font-display text-4xl font-black text-white">{getUnauthenticatedError()}</h1>
        </div>
      </div>
    </main>
  )
}