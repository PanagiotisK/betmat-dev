'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useLanguage } from '@/components/LanguageProvider'
import { siteCopy } from '@/lib/siteCopy'

export default function Navbar() {
  const [scrolled,    setScrolled]    = useState(false)
  const [menuOpen,    setMenuOpen]    = useState(false)
  const { language, setLanguage } = useLanguage()
  const copy = siteCopy[language].navbar

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-brand-bg/78 backdrop-blur-2xl border-b border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.28)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto flex h-[88px] items-center justify-between px-4 sm:h-[104px] sm:px-6 lg:h-[118px] lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-[66px] w-[192px] overflow-hidden transition-all duration-300 group-hover:scale-[1.02] sm:h-[88px] sm:w-[252px] lg:h-[112px] lg:w-[328px]">
            <img
              src="/betmat-logo-xs.png?v=20260501"
              alt="BetMat Logo"
              className="h-full w-full object-contain"
            />
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 self-center rounded-full border border-white/8 bg-white/[0.02] px-6 py-3.5 backdrop-blur-xl">
          {copy.navLinks.map((l: { label: string; href: string }) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-brand-muted hover:text-white transition-colors duration-200 relative group"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-brand-accent group-hover:w-full transition-all duration-300" />
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center self-center gap-3.5">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1.5">
            {(['el', 'en'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLanguage(option)}
                className={`rounded-full px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition ${language === option ? 'bg-brand-accent text-brand-bg' : 'text-brand-muted hover:text-white'}`}
                aria-label={`${copy.languageLabel}: ${option.toUpperCase()}`}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <Link
            href="https://t.me/betmatfree"
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-id="navbar-free"
            data-analytics-label="Navbar Free CTA"
            className="rounded-full border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-brand-accent/40 hover:text-brand-accent"
          >
            {copy.freeTips}
          </Link>
          <Link
            href="https://t.me/andreasmatt4"
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-id="navbar-vip"
            data-analytics-label="Navbar VIP CTA"
            className="rounded-full bg-brand-accent px-5 py-3 text-sm font-black text-brand-bg transition-all duration-300 hover:shadow-glow-green"
          >
            {copy.vipAccess}
          </Link>
        </div>

        <button
          className="lg:hidden inline-flex h-12 w-12 shrink-0 items-center justify-center text-white"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={copy.mobileMenuLabel}
        >
          <div className="relative h-4 w-6">
            <div className={`absolute left-0 top-0 h-0.5 w-6 bg-white transition-all ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
            <div className={`absolute left-0 top-[7px] h-0.5 w-6 bg-white transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <div className={`absolute left-0 top-[14px] h-0.5 w-6 bg-white transition-all ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </div>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-brand-card/95 backdrop-blur-xl border-b border-white/10 px-4 pb-4">
          {copy.navLinks.map((l: { label: string; href: string }) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="block py-3 text-brand-muted hover:text-white border-b border-white/8 text-sm font-medium"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-4 flex items-center justify-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {(['el', 'en'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLanguage(option)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] transition ${language === option ? 'bg-brand-accent text-brand-bg' : 'text-brand-muted hover:text-white'}`}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="pt-4 flex flex-col gap-2">
            <Link
              href="https://t.me/betmatfree"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="mobile-navbar-free"
              data-analytics-label="Mobile Navbar Free CTA"
              className="w-full text-center py-3 rounded-full border border-white/10 bg-white/[0.03] text-white text-sm font-semibold"
            >
              {copy.freeTips}
            </Link>
            <Link
              href="https://t.me/andreasmatt4"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-id="mobile-navbar-vip"
              data-analytics-label="Mobile Navbar VIP CTA"
              className="w-full text-center py-3 rounded-full bg-brand-accent text-brand-bg text-sm font-bold"
            >
              {copy.vipAccess}
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
