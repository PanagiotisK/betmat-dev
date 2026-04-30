'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/LanguageProvider'
import { siteCopy } from '@/lib/siteCopy'

export default function Services() {
  const { language } = useLanguage()
  const copy = siteCopy[language].services

  return (
    <section className="relative px-4 py-24" id="services">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="mb-16 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-brand-muted">{copy.eyebrow}</span>
            <h2 className="mt-3 font-display text-4xl font-black text-white md:text-5xl">
              {copy.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-brand-muted">
            {copy.description}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {copy.list.map((s: { icon: string; title: string; description: string; features: string[]; href: string }, index: number) => (
            <div
              key={s.title}
              className="group relative overflow-hidden rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] p-5 transition-all duration-500 hover:-translate-y-1 shadow-card sm:rounded-[30px] sm:p-7"
            >
                <div className="absolute inset-x-0 top-0 h-px accent-line opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/8 bg-white/[0.03] text-xl text-brand-accent sm:mb-10 sm:h-14 sm:w-14 sm:text-2xl">
                  {s.icon}
                </div>

                <div className="mb-6 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-muted">0{index + 1}</div>
                <h3 className="mb-3 font-display text-xl font-bold text-white sm:text-2xl">{s.title}</h3>
                <p className="text-brand-muted text-sm leading-7 mb-6">{s.description}</p>

                <ul className="mt-auto space-y-2 mb-6">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-brand-muted">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-analytics-id={`services-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  data-analytics-label={`${s.title} CTA`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-bold text-white transition-colors duration-200 hover:border-brand-accent/40 hover:text-brand-accent sm:w-auto"
                >
                  {copy.cta}
                </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] p-6 shadow-card">
          <p className="mb-5 text-center text-xs font-bold uppercase tracking-[0.28em] text-brand-muted">
            {copy.partners}
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-brand-muted text-sm font-semibold">
            {copy.brands.map((b: string) => (
              <span key={b} className="cursor-default rounded-full border border-white/8 bg-white/[0.03] px-4 py-2 hover:text-white transition-colors">{b}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
