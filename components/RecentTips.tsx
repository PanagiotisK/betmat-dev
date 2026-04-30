'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/LanguageProvider'
import { useSiteContent } from '@/components/SiteContentProvider'
import { localizeText } from '@/lib/siteContent'
import { siteCopy } from '@/lib/siteCopy'

const resultStyle = {
  WIN:  'text-brand-green  bg-brand-green/10  border-brand-green/30',
  LOSS: 'text-red-400      bg-red-400/10      border-red-400/30',
}

export default function RecentTips() {
  const { language } = useLanguage()
  const { content } = useSiteContent()
  const copy = siteCopy[language].recentTips
  const summary = content?.recentSummary.length
    ? content.recentSummary.map((item) => ({ label: localizeText(item.label, language), val: item.val, sub: item.sub }))
    : copy.summary
  const tips = content?.recentTips.length
    ? content.recentTips.map((item) => ({ ...item, date: localizeText(item.date, language) }))
    : copy.tips

  return (
    <section className="relative px-4 py-24" id="results">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-brand-muted">{copy.eyebrow}</span>
            <h2 className="mt-2 font-display text-4xl md:text-5xl font-black text-white">{copy.title}</h2>
          </div>
          <Link
            href="https://t.me/andreasmatt4"
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-id="recent-tips-cta"
            data-analytics-label="Recent Tips CTA"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-bold text-white hover:border-brand-accent/40 hover:text-brand-accent transition-colors"
          >
            {copy.cta}
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {tips.map((t: { sport: string; tag: string; title: string; odds: string; result: 'WIN' | 'LOSS'; date: string }, i: number) => (
            <div
              key={i}
              className="group flex flex-col items-start gap-4 rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand-accent/30 shadow-card sm:flex-row sm:items-center"
            >
              <span className="text-2xl shrink-0">{t.sport}</span>
              <div className="flex-1 min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-brand-muted font-semibold uppercase tracking-wide">{t.tag}</span>
                  <span className="text-xs text-brand-muted/50">·</span>
                  <span className="text-xs text-brand-muted">{t.date}</span>
                </div>
                <p className="text-sm font-semibold text-white sm:truncate">{t.title}</p>
              </div>
              <div className="flex w-full flex-row items-center justify-between gap-3 shrink-0 sm:w-auto sm:flex-col sm:items-end sm:justify-start sm:gap-1">
                <span className="text-xs font-bold text-brand-accent">{t.odds}</span>
                <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${resultStyle[t.result as keyof typeof resultStyle]}`}>
                  {t.result}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] p-6 shadow-card sm:grid-cols-3">
          {summary.map((s: { label: string; val: string; sub: string }) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-2xl md:text-3xl font-black text-brand-accent">{s.val}</div>
              <div className="text-xs text-brand-muted mt-1">{s.sub} · <span className="text-brand-muted/60">{s.label}</span></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
