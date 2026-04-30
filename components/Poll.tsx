'use client'
import { useState, useEffect, useMemo } from 'react'
import { dispatchAnalyticsEvent } from '@/lib/analyticsClient'
import { useLanguage } from '@/components/LanguageProvider'
import { siteCopy } from '@/lib/siteCopy'

const POLL_REFRESH_INTERVAL_MS = 10 * 60 * 1000

interface PollOption {
  _id?: string
  text: string
  votes: number
}

interface Poll {
  _id: string
  question: string
  options: PollOption[]
  isActive: boolean
}

export default function PollSection() {
  const [poll,        setPoll]        = useState<Poll | null>(null)
  const [voted,       setVoted]       = useState<number | null>(null)
  const [loading,     setLoading]     = useState(true)
  const [submitting,  setSubmitting]  = useState(false)
  const [error,       setError]       = useState<string | null>(null)
  const { language } = useLanguage()
  const copy = siteCopy[language].poll

  const demoPoll: Poll = useMemo(() => ({
    _id: 'demo',
    question: copy.demoQuestion,
    options: copy.demoOptions.map((text: string, index: number) => ({ text, votes: [142, 98, 67, 54][index] })),
    isActive: true,
  }), [copy.demoOptions, copy.demoQuestion])

  useEffect(() => {
    let cancelled = false

    const fetchPoll = async () => {
      try {
        const res = await fetch('/api/polls', { cache: 'no-store' })
        const data = await res.json()
        if (cancelled) return

        if (data.success && data.data.length > 0) {
          setPoll(data.data[0])
        } else {
          setPoll(demoPoll)
        }
      } catch {
        if (!cancelled) {
          setPoll(demoPoll)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchPoll()
    const intervalId = window.setInterval(() => {
      void fetchPoll()
    }, POLL_REFRESH_INTERVAL_MS)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [demoPoll])

  // Restore vote from localStorage
  useEffect(() => {
    if (!poll) return
    const stored = localStorage.getItem(`betmat_poll_${poll._id}`)
    if (stored !== null) setVoted(parseInt(stored))
  }, [poll])

  const totalVotes = poll?.options.reduce((s, o) => s + o.votes, 0) ?? 0

  const submitVote = async (idx: number) => {
    if (!poll || voted !== null || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      if (poll._id === 'demo') {
        // Local-only demo vote
        setPoll(prev => {
          if (!prev) return prev
          const opts = prev.options.map((o, i) => i === idx ? { ...o, votes: o.votes + 1 } : o)
          return { ...prev, options: opts }
        })
      } else {
        const res = await fetch(`/api/polls/${poll._id}/vote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ optionIndex: idx }),
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error)
        setPoll(data.data)
      }
      setVoted(idx)
      localStorage.setItem(`betmat_poll_${poll._id}`, String(idx))
      dispatchAnalyticsEvent({
        type: 'poll_vote',
        path: '/#poll',
        payload: {
          analyticsId: 'homepage-poll',
          pollId: poll._id,
          optionIndex: idx,
          optionText: poll.options[idx]?.text,
          question: poll.question,
        },
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : copy.error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="poll" className="relative py-24 px-4 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full bg-brand-accent/8 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <span className="text-xs font-bold tracking-widest text-brand-muted uppercase">{copy.eyebrow}</span>
          <h2 className="mt-3 font-display text-4xl md:text-5xl font-black text-white">
            {copy.titlePrefix} <span className="text-brand-accent">{copy.titleAccent}</span>
          </h2>
          <p className="mt-3 text-brand-muted">{copy.subtitle}</p>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block w-10 h-10 border-2 border-brand-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : poll ? (
          <div className="rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(28,28,28,0.95),rgba(18,18,18,0.98))] p-5 shadow-card sm:p-8">
            <div className="flex items-start gap-3 mb-7">
              <span className="text-3xl">🗳️</span>
              <h3 className="font-display text-xl md:text-2xl font-bold text-white leading-snug">
                {poll.question}
              </h3>
            </div>

            <div className="space-y-3">
              {poll.options.map((opt, idx) => {
                const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0
                const isVoted = voted === idx
                const showResults = voted !== null

                return (
                  <button
                    key={idx}
                    onClick={() => submitVote(idx)}
                    disabled={voted !== null || submitting || !poll.isActive}
                    className={`relative w-full text-left rounded-xl overflow-hidden transition-all duration-300 ${
                      voted === null && poll.isActive
                        ? 'hover:border-brand-accent/40 hover:scale-[1.01] cursor-pointer'
                        : 'cursor-default'
                    } ${
                      isVoted
                        ? 'border-2 border-brand-accent shadow-glow-green'
                        : 'border border-white/8 bg-white/[0.02]'
                    }`}
                  >
                    {showResults && (
                      <div
                        className={`absolute inset-0 transition-all duration-700 ease-out ${
                          isVoted ? 'bg-brand-accent/18' : 'bg-white/[0.06]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    )}

                    <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        {isVoted && <span className="text-brand-accent font-bold">✓</span>}
                        <span className={`text-sm font-semibold ${isVoted ? 'text-white' : 'text-brand-muted'} break-words`}>
                          {opt.text}
                        </span>
                      </div>
                      {showResults && (
                        <span className={`text-sm font-bold ml-4 ${isVoted ? 'text-brand-accent' : 'text-brand-muted'}`}>
                          {pct}%
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-col items-start gap-2 text-xs text-brand-muted sm:flex-row sm:items-center sm:justify-between">
              <span>{totalVotes} {copy.totalVotes}</span>
              {!poll.isActive && <span className="text-white font-semibold">{copy.closed}</span>}
              {voted !== null && (
                <span className="text-brand-green font-semibold">{copy.saved}</span>
              )}
            </div>

            {error && (
              <p className="mt-3 text-center text-sm text-red-400">{error}</p>
            )}
          </div>
        ) : null}
      </div>
    </section>
  )
}
