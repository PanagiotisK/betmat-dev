'use client'
import Link from 'next/link'
import { useLanguage } from '@/components/LanguageProvider'
import { useSiteContent } from '@/components/SiteContentProvider'
import { localizeText } from '@/lib/siteContent'
import { siteCopy } from '@/lib/siteCopy'

export default function Hero() {
  const { language } = useLanguage()
  const { content } = useSiteContent()
  const copy = siteCopy[language].hero
  const tickerItems = content?.tickerItems.length ? content.tickerItems.map((item) => localizeText(item, language)) : copy.tickerItems
  const heroMatches = content?.heroMatches.length
    ? content.heroMatches.map((item) => [item.match, localizeText(item.tip, language), item.odd] as [string, string, string])
    : copy.matches

  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-24 sm:pb-16 sm:pt-28 md:pt-32">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-white/8 blur-[120px]" />
        <div className="absolute right-[10%] top-[18%] h-[260px] w-[260px] rounded-full bg-brand-accent/10 blur-[90px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.96),rgba(18,18,18,0.98))] shadow-card sm:rounded-[36px]">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),transparent_34%)]" />
        <div className="relative overflow-hidden border-b border-white/8 py-3">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.03),transparent)]" />
          <div className="flex whitespace-nowrap animate-ticker will-change-transform text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-muted sm:text-[11px] sm:tracking-[0.25em]">
            {[...tickerItems, ...tickerItems].map((item: string, i: number) => (
              <span key={i} className="mx-5 sm:mx-8">{item}</span>
            ))}
          </div>
        </div>

        <div className="grid gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-10 md:px-10 md:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-12 lg:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex max-w-full flex-wrap items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-muted sm:text-[11px] sm:tracking-[0.28em]">
              <span className="h-2 w-2 rounded-full bg-brand-accent shadow-glow-green" />
              {copy.badge}
            </div>

            <h1 className="mt-6 font-display text-[clamp(3rem,15vw,4.75rem)] font-black leading-[0.92] tracking-tight text-white sm:mt-8 sm:text-6xl lg:text-8xl">
              {copy.titleLine1}
              <span className="block text-brand-accent">{copy.titleLine2}</span>
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-brand-muted md:text-lg md:leading-8">
              {copy.description}
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="https://t.me/andreasmatt4"
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-id="hero-vip"
                data-analytics-label="Hero VIP CTA"
                className="w-full rounded-full bg-brand-accent px-7 py-4 text-center text-sm font-black uppercase tracking-[0.2em] text-brand-bg transition hover:shadow-glow-green sm:w-auto"
              >
                {copy.primaryCta}
              </Link>
              <Link
                href="https://t.me/betmatfree"
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-id="hero-free"
                data-analytics-label="Hero Free CTA"
                className="w-full rounded-full border border-white/10 bg-white/[0.03] px-7 py-4 text-center text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:border-brand-accent/40 hover:text-brand-accent sm:w-auto"
              >
                {copy.secondaryCta}
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-3">
              {copy.stats.map((item: { label: string; value: string }) => (
                <div key={item.label} className="rounded-[28px] border border-white/8 bg-white/[0.03] p-5 backdrop-blur-xl">
                  <div className="font-display text-3xl font-black text-white">{item.value}</div>
                  <div className="mt-1 text-xs font-bold uppercase tracking-[0.22em] text-brand-muted">{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative lg:pl-6">
            <div className="absolute -left-6 top-10 hidden h-40 w-40 rounded-full bg-brand-accent/10 blur-[80px] lg:block" />
            <div className="relative ml-auto max-w-[460px] rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(34,34,34,0.92),rgba(19,19,19,0.96))] p-4 shadow-card backdrop-blur-2xl sm:rounded-[34px] sm:p-5">
              <div className="rounded-[24px] border border-white/8 bg-[#131313] p-4 sm:rounded-[28px] sm:p-5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em] text-brand-muted sm:text-[11px] sm:tracking-[0.22em]">
                  <span>{copy.liveBoard}</span>
                  <span className="text-brand-accent">{copy.updatedNow}</span>
                </div>
                <div className="mt-5 space-y-3">
                  {heroMatches.map(([match, tip, odd]: [string, string, string]) => (
                    <div key={match} className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
                      <div className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
                        <div>
                          <div className="text-sm font-bold text-white">{match}</div>
                          <div className="mt-1 text-xs uppercase tracking-[0.18em] text-brand-muted">{tip}</div>
                        </div>
                        <div className="rounded-full border border-brand-accent/30 bg-brand-accent/10 px-3 py-1 text-xs font-black text-brand-accent">
                          {odd}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-muted">{copy.roiSignal}</div>
                  <div className="mt-3 font-display text-4xl font-black text-brand-accent">+78%</div>
                </div>
                <div className="rounded-[24px] border border-white/8 bg-white/[0.03] p-5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-muted">{copy.delivery}</div>
                  <div className="mt-3 font-display text-4xl font-black text-white">24/7</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-7xl">
        <div className="h-px accent-line" />
      </div>
    </section>
  )
}
