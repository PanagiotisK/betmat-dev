'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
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
      <div className="max-w-7xl mx-auto flex h-18 items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-[116px] overflow-hidden transition-all duration-300 group-hover:scale-[1.02] sm:h-12 sm:w-[138px] lg:h-14 lg:w-[164px]">
            <Image
              src="/betmat-logo.png"
              alt="BetMat Logo"
              fill
              sizes="(min-width: 1024px) 164px, (min-width: 640px) 138px, 116px"
              className="object-contain"
              priority
            />
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-8 rounded-full border border-white/8 bg-white/[0.02] px-6 py-3 backdrop-blur-xl">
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

        <div className="hidden lg:flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {(['el', 'en'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLanguage(option)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] transition ${language === option ? 'bg-brand-accent text-brand-bg' : 'text-brand-muted hover:text-white'}`}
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
            className="px-5 py-2.5 rounded-full border border-white/10 bg-white/[0.03] text-white text-sm font-semibold hover:border-brand-accent/40 hover:text-brand-accent transition-colors"
          >
            {copy.freeTips}
          </Link>
          <Link
            href="https://t.me/andreasmatt4"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-full bg-brand-accent text-brand-bg text-sm font-black hover:shadow-glow-green transition-all duration-300"
          >
            {copy.vipAccess}
          </Link>
        </div>

        <button
          className="lg:hidden text-white p-1"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={copy.mobileMenuLabel}
        >
          <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <div className={`w-6 h-0.5 bg-white mb-1.5 transition-all ${menuOpen ? 'opacity-0' : ''}`} />
          <div className={`w-6 h-0.5 bg-white transition-all ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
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
              className="w-full text-center py-3 rounded-full border border-white/10 bg-white/[0.03] text-white text-sm font-semibold"
            >
              {copy.freeTips}
            </Link>
            <Link
              href="https://t.me/andreasmatt4"
              target="_blank"
              rel="noopener noreferrer"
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
