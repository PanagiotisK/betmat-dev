'use client'
import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/components/LanguageProvider'
import { siteCopy } from '@/lib/siteCopy'

type StatItem = {
  value: number
  suffix: string
  label: string
  icon: string
  color: string
}

function useCountUp(target: number, duration = 2000, active: boolean) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!active) return
    let start = 0
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      start = Math.min(start + step, target)
      setCount(start)
      if (start >= target) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration, active])
  return count
}

function StatCard({ value, suffix, label, icon, color, active }: StatItem & { active: boolean }) {
  const count = useCountUp(value, 1800, active)
  const colorMap: Record<string, string> = {
    'brand-accent': 'text-brand-accent shadow-glow-green',
  }
  const borderMap: Record<string, string> = {
    'brand-accent': 'border-white/8 hover:border-brand-accent/40',
  }

  return (
    <div
      className={`relative group overflow-hidden rounded-[28px] border bg-[linear-gradient(180deg,rgba(29,29,29,0.95),rgba(18,18,18,0.95))] p-7 transition-all duration-500 hover:-translate-y-1 shadow-card ${borderMap[color]}`}
    >
      <div className="absolute inset-x-0 top-0 h-px accent-line opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="mb-8 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/8 bg-white/[0.03] text-xs font-black tracking-[0.18em] text-brand-muted">{icon}</span>
      <div className={`font-display text-5xl font-black ${colorMap[color]} transition-all duration-300`}>
        {count}{suffix}
      </div>
      <div className="mt-3 text-xs font-bold uppercase tracking-[0.24em] text-brand-muted">{label}</div>
    </div>
  )
}

export default function Stats() {
  const ref = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(false)
  const { language } = useLanguage()
  const copy = siteCopy[language].stats

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setActive(true) },
      { threshold: 0.3 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section className="relative px-4 py-24" id="stats">
      <div ref={ref} className="max-w-6xl mx-auto">
        <div className="mb-14 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.28em] text-brand-muted">{copy.eyebrow}</span>
            <h2 className="mt-3 max-w-xl font-display text-4xl font-black text-white md:text-5xl">
              {copy.title}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-brand-muted">
            {copy.description}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {copy.items.map((s: { value: number; suffix: string; label: string; icon: string; color: string }) => (
            <StatCard key={s.label} {...s} active={active} />
          ))}
        </div>
      </div>
    </section>
  )
}
