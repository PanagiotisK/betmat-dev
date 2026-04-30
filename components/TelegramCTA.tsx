'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/LanguageProvider'
import { siteCopy } from '@/lib/siteCopy'

export default function TelegramCTA() {
  const { language } = useLanguage()
  const copy = siteCopy[language].telegram

  return (
    <section className="relative py-24 px-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-white/8 blur-[120px]" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[300px] rounded-full bg-brand-accent/10 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <div className="mb-8 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-5 py-2 text-center">
          <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
          <span className="text-xs font-bold text-brand-muted tracking-widest uppercase">
            {copy.badge}
          </span>
        </div>

        <div className="rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] px-4 py-10 shadow-card sm:rounded-[34px] sm:px-6 md:px-12">
          <h2 className="mb-6 font-display text-4xl font-black leading-tight text-white sm:text-5xl md:text-7xl">
            {copy.titlePrefix} <span className="text-brand-accent">{copy.titleAccent}</span>
          </h2>

          <p className="mx-auto mb-10 max-w-xl text-base leading-7 text-brand-muted sm:text-lg sm:leading-8">
            {copy.description}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-14">
            <Link
              href="https://t.me/andreasmatt4"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="telegram-vip"
              data-analytics-label="Telegram VIP CTA"
              className="group relative w-full overflow-hidden rounded-full bg-brand-accent px-6 py-4 text-brand-bg shadow-glow-green transition-all duration-300 hover:scale-[1.02] sm:w-auto sm:px-8 text-base font-black sm:text-lg"
            >
              <span className="relative z-10">{copy.vip}</span>
            </Link>
            <Link
              href="https://t.me/betmatfree"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="telegram-free"
              data-analytics-label="Telegram Free CTA"
              className="w-full rounded-full border border-white/10 bg-white/[0.03] px-6 py-4 text-white transition-all duration-300 hover:border-brand-accent/40 hover:text-brand-accent sm:w-auto sm:px-8 text-base font-bold sm:text-lg"
            >
              {copy.free}
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
          <Link
            href="https://www.instagram.com/bet_mat._/"
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-id="telegram-instagram"
            data-analytics-label="Telegram Section Instagram"
            className="flex items-center gap-2 break-all text-center text-sm font-medium text-brand-muted transition-colors hover:text-white"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
            </svg>
            @bet_mat._
          </Link>
          <Link
            href="mailto:andreasmattheakakis@gmail.com"
            data-analytics-id="telegram-email"
            data-analytics-label="Telegram Section Email"
            className="flex items-center gap-2 break-all text-center text-sm font-medium text-brand-muted transition-colors hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            andreasmattheakakis@gmail.com
          </Link>
        </div>
        </div>
      </div>
    </section>
  )
}
