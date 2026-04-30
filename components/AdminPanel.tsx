'use client'

import { FormEvent, useEffect, useMemo, useState } from 'react'
import type { SiteContentData } from '@/lib/siteContent'
import { defaultSiteContent } from '@/lib/siteContent'

type AdminPanelProps = {
  adminUuid: string
}

type AdminSection = 'posts' | 'polls' | 'tickerItems' | 'matches' | 'recentSummary' | 'recentTips'

type PostCategory = 'football' | 'basketball' | 'tennis' | 'general'
type PostResult = 'win' | 'loss' | 'pending'

type AdminPost = {
  _id: string
  title: string
  slug: string
  excerpt: string
  content: string
  category: PostCategory
  imageUrl?: string
  odds?: string
  result?: PostResult
  isPinned: boolean
  publishedAt: string
}

type AdminPoll = {
  _id: string
  question: string
  options: Array<{ text: string; votes: number }>
  isActive: boolean
  expiresAt?: string
  createdAt?: string
}

const initialPost = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'general' as PostCategory,
  imageUrl: '',
  odds: '',
  result: 'pending' as PostResult,
  isPinned: false,
}

const initialPoll = {
  question: '',
  optionsText: 'Option 1\nOption 2',
  isActive: true,
  expiresAt: '',
}

type SiteContentEditorState = {
  tickerItems: string
  matches: string
  recentSummary: string
  recentTips: string
}

const initialSiteContentEditors: SiteContentEditorState = {
  tickerItems: '',
  matches: '',
  recentSummary: '',
  recentTips: '',
}

const sidebarSections: Array<{ id: AdminSection; label: string; accent: 'gold' | 'blue' | 'green' | 'purple' }> = [
  { id: 'posts', label: 'Posts', accent: 'gold' },
  { id: 'polls', label: 'Polls', accent: 'blue' },
  { id: 'tickerItems', label: 'Ticker Items', accent: 'green' },
  { id: 'matches', label: 'Matches', accent: 'green' },
  { id: 'recentSummary', label: 'Recent Summary', accent: 'green' },
  { id: 'recentTips', label: 'Recent Tips', accent: 'green' },
]

export default function AdminPanel({ adminUuid }: AdminPanelProps) {
  const [posts, setPosts] = useState<AdminPost[]>([])
  const [polls, setPolls] = useState<AdminPoll[]>([])
  const [siteEditors, setSiteEditors] = useState<SiteContentEditorState>(initialSiteContentEditors)
  const [postForm, setPostForm] = useState(initialPost)
  const [pollForm, setPollForm] = useState(initialPoll)
  const [activeSection, setActiveSection] = useState<AdminSection>('posts')
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  function buildAdminHeaders(includeJson = false) {
    return {
      ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
      'x-admin-uuid': adminUuid,
    }
  }

  function syncSiteEditors(content: SiteContentData) {
    setSiteEditors({
      tickerItems: JSON.stringify(content.tickerItems, null, 2),
      matches: JSON.stringify(content.heroMatches, null, 2),
      recentSummary: JSON.stringify(content.recentSummary, null, 2),
      recentTips: JSON.stringify(content.recentTips, null, 2),
    })
  }

  async function handleResponse(response: Response) {
    const payload = await response.json()
    if (!response.ok || !payload.success) {
      throw new Error(payload.error ?? 'Request failed')
    }
    return payload
  }

  async function loadData() {
    setError(null)
    try {
      const [postsRes, pollsRes, siteContentRes] = await Promise.all([
        fetch('/api/posts?limit=20', { cache: 'no-store', headers: buildAdminHeaders() }),
        fetch('/api/polls?includeAll=true&limit=20', { cache: 'no-store', headers: buildAdminHeaders() }),
        fetch('/api/site-content', { cache: 'no-store' }),
      ])
      const postsPayload = await handleResponse(postsRes)
      const pollsPayload = await handleResponse(pollsRes)
      const siteContentPayload = await handleResponse(siteContentRes)
      setPosts(postsPayload.data)
      setPolls(pollsPayload.data)
      syncSiteEditors(siteContentPayload.data)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load admin data')
    }
  }

  useEffect(() => {
    void loadData()
  }, [adminUuid])

  const activePollCount = useMemo(() => polls.filter((poll) => poll.isActive).length, [polls])

  function setSiteEditorValue(section: Exclude<AdminSection, 'posts' | 'polls'>, value: string) {
    setSiteEditors((current) => ({ ...current, [section]: value }))
  }

  function parseSiteSection(section: Exclude<AdminSection, 'posts' | 'polls'>) {
    const value = JSON.parse(siteEditors[section])

    if (!Array.isArray(value)) {
      throw new Error('This section must be a JSON array.')
    }

    switch (section) {
      case 'tickerItems':
        return { tickerItems: value }
      case 'matches':
        return { heroMatches: value }
      case 'recentSummary':
        return { recentSummary: value }
      case 'recentTips':
        return { recentTips: value }
    }
  }

  async function saveSiteSection(section: Exclude<AdminSection, 'posts' | 'polls'>) {
    setBusyAction(`save-${section}`)
    setError(null)
    setSuccess(null)

    try {
      const payload = parseSiteSection(section)
      const response = await fetch('/api/site-content', {
        method: 'PUT',
        headers: buildAdminHeaders(true),
        body: JSON.stringify(payload),
      })
      const result = await handleResponse(response)
      syncSiteEditors(result.data)
      setSuccess(`${sidebarSections.find((item) => item.id === section)?.label ?? 'Section'} updated.`)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Failed to update site content')
    } finally {
      setBusyAction(null)
    }
  }

  async function submitPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyAction('create-post')
    setError(null)
    setSuccess(null)
    try {
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: buildAdminHeaders(true),
        body: JSON.stringify({
          ...postForm,
          imageUrl: postForm.imageUrl || undefined,
          odds: postForm.odds || undefined,
        }),
      })
      await handleResponse(response)
      setPostForm(initialPost)
      setSuccess('Post created successfully.')
      await loadData()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create post')
    } finally {
      setBusyAction(null)
    }
  }

  async function submitPoll(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusyAction('create-poll')
    setError(null)
    setSuccess(null)
    try {
      const options = pollForm.optionsText
        .split('\n')
        .map((option) => option.trim())
        .filter(Boolean)
        .map((text) => ({ text, votes: 0 }))

      const response = await fetch('/api/polls', {
        method: 'POST',
        headers: buildAdminHeaders(true),
        body: JSON.stringify({
          question: pollForm.question,
          options,
          isActive: pollForm.isActive,
          expiresAt: pollForm.expiresAt || undefined,
        }),
      })
      await handleResponse(response)
      setPollForm(initialPoll)
      setSuccess('Poll created successfully.')
      await loadData()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create poll')
    } finally {
      setBusyAction(null)
    }
  }

  async function deletePost(id: string) {
    setBusyAction(`delete-post-${id}`)
    setError(null)
    setSuccess(null)
    try {
      const response = await fetch(`/api/posts/${id}`, { method: 'DELETE', headers: buildAdminHeaders() })
      await handleResponse(response)
      setSuccess('Post deleted.')
      await loadData()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete post')
    } finally {
      setBusyAction(null)
    }
  }

  async function deletePoll(id: string) {
    setBusyAction(`delete-poll-${id}`)
    setError(null)
    setSuccess(null)
    try {
      const response = await fetch(`/api/polls/${id}`, { method: 'DELETE', headers: buildAdminHeaders() })
      await handleResponse(response)
      setSuccess('Poll deleted.')
      await loadData()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete poll')
    } finally {
      setBusyAction(null)
    }
  }

  async function togglePoll(id: string, isActive: boolean) {
    setBusyAction(`toggle-poll-${id}`)
    setError(null)
    setSuccess(null)
    try {
      const response = await fetch(`/api/polls/${id}`, {
        method: 'PUT',
        headers: buildAdminHeaders(true),
        body: JSON.stringify({ isActive: !isActive }),
      })
      await handleResponse(response)
      setSuccess(`Poll ${isActive ? 'closed' : 'activated'}.`)
      await loadData()
    } catch (toggleError) {
      setError(toggleError instanceof Error ? toggleError.message : 'Failed to update poll')
    } finally {
      setBusyAction(null)
    }
  }

  return (
    <main className="min-h-screen bg-brand-bg px-4 py-24 text-white">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-blue">Admin View</p>
              <h1 className="mt-3 font-display text-4xl font-black md:text-6xl">
                Control <span className="text-brand-gold">Content</span> & <span className="text-brand-blue">Delivery</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm text-brand-muted md:text-base">
                Posts, polls, ticker items, live-board matches, stat cards, services, bookmakers and result blocks now live under one admin workspace.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Posts" value={String(posts.length)} accent="gold" />
              <StatCard label="Polls" value={String(polls.length)} accent="blue" />
              <StatCard label="Active Polls" value={String(activePollCount)} accent="green" />
              <StatCard label="Managed Blocks" value="8" accent="purple" />
            </div>
          </div>
          {(error || success) && (
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <div className={`rounded-2xl border px-4 py-3 text-sm ${error ? 'border-red-500/30 bg-red-500/10 text-red-200' : 'border-brand-green/30 bg-brand-green/10 text-brand-green'}`}>
                {error ?? success}
              </div>
            </div>
          )}
          <div className="mt-6 rounded-2xl border border-brand-border bg-brand-bg p-5 text-sm text-brand-muted">
            Homepage dynamic content is stored in MongoDB as a singleton site-content document with the key <span className="font-semibold text-white">homepage</span>. The public site reads that document first and falls back to the static defaults only if Mongo has no saved content yet.
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[260px_1fr]">
          <aside className="rounded-3xl border border-brand-border bg-brand-card p-4 shadow-card lg:sticky lg:top-24 lg:self-start">
            <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.28em] text-brand-muted">Sections</p>
            <div className="space-y-2">
              {sidebarSections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${activeSection === section.id ? 'border-brand-accent bg-brand-accent/10 text-white' : 'border-brand-border bg-brand-bg text-brand-muted hover:border-white/10 hover:text-white'}`}
                >
                  <span className="text-sm font-bold uppercase tracking-[0.16em]">{section.label}</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.16em] text-brand-accent">Edit</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="space-y-8">
            {activeSection === 'posts' && (
              <>
                <form onSubmit={submitPost} className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-gold">Create Post</p>
                      <h2 className="mt-2 font-display text-3xl font-black">New Betting Post</h2>
                    </div>
                    <button
                      type="submit"
                      disabled={busyAction === 'create-post'}
                      className="rounded-full bg-gradient-to-r from-brand-gold to-yellow-300 px-5 py-3 text-sm font-black text-brand-bg transition hover:shadow-glow-gold disabled:opacity-50"
                    >
                      {busyAction === 'create-post' ? 'Publishing...' : 'Publish Post'}
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Title">
                      <input value={postForm.title} onChange={(event) => setPostForm((current) => ({ ...current, title: event.target.value }))} required className={inputClassName} />
                    </Field>
                    <Field label="Slug">
                      <input value={postForm.slug} onChange={(event) => setPostForm((current) => ({ ...current, slug: event.target.value }))} placeholder="auto-generated if empty" className={inputClassName} />
                    </Field>
                    <Field label="Category">
                      <select value={postForm.category} onChange={(event) => setPostForm((current) => ({ ...current, category: event.target.value as PostCategory }))} className={inputClassName}>
                        <option value="general">General</option>
                        <option value="football">Football</option>
                        <option value="basketball">Basketball</option>
                        <option value="tennis">Tennis</option>
                      </select>
                    </Field>
                    <Field label="Result">
                      <select value={postForm.result} onChange={(event) => setPostForm((current) => ({ ...current, result: event.target.value as PostResult }))} className={inputClassName}>
                        <option value="pending">Pending</option>
                        <option value="win">Win</option>
                        <option value="loss">Loss</option>
                      </select>
                    </Field>
                    <Field label="Odds">
                      <input value={postForm.odds} onChange={(event) => setPostForm((current) => ({ ...current, odds: event.target.value }))} placeholder="@1.85" className={inputClassName} />
                    </Field>
                    <Field label="Image URL">
                      <input value={postForm.imageUrl} onChange={(event) => setPostForm((current) => ({ ...current, imageUrl: event.target.value }))} placeholder="https://..." className={inputClassName} />
                    </Field>
                    <Field label="Excerpt" fullWidth>
                      <textarea value={postForm.excerpt} onChange={(event) => setPostForm((current) => ({ ...current, excerpt: event.target.value }))} rows={3} required className={textareaClassName} />
                    </Field>
                    <Field label="Content" fullWidth>
                      <textarea value={postForm.content} onChange={(event) => setPostForm((current) => ({ ...current, content: event.target.value }))} rows={8} required className={textareaClassName} />
                    </Field>
                  </div>

                  <label className="mt-5 inline-flex items-center gap-3 rounded-full border border-brand-border bg-brand-bg px-4 py-2 text-sm text-brand-muted">
                    <input type="checkbox" checked={postForm.isPinned} onChange={(event) => setPostForm((current) => ({ ...current, isPinned: event.target.checked }))} className="h-4 w-4 accent-[#FFD700]" />
                    Pin this post to the top of results
                  </label>
                </form>

                <div className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-gold">Manage Posts</p>
                      <h2 className="mt-2 font-display text-3xl font-black">Recent Posts</h2>
                    </div>
                    <button onClick={() => void loadData()} className="rounded-full border border-brand-border px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-muted transition hover:border-brand-gold hover:text-white">
                      Refresh
                    </button>
                  </div>
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <article key={post._id} className="rounded-2xl border border-brand-border bg-brand-bg p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-brand-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-gold">{post.category}</span>
                              {post.isPinned && <span className="rounded-full bg-brand-blue/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-blue">Pinned</span>}
                              <span className="rounded-full bg-brand-border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-muted">{post.result ?? 'pending'}</span>
                            </div>
                            <h3 className="mt-3 text-lg font-bold text-white">{post.title}</h3>
                            <p className="mt-2 text-sm text-brand-muted">{post.excerpt}</p>
                          </div>
                          <button
                            onClick={() => void deletePost(post._id)}
                            disabled={busyAction === `delete-post-${post._id}`}
                            className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                    {posts.length === 0 && <EmptyState label="No posts yet." />}
                  </div>
                </div>
              </>
            )}

            {activeSection === 'polls' && (
              <>
                <form onSubmit={submitPoll} className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-blue">Create Poll</p>
                      <h2 className="mt-2 font-display text-3xl font-black">Daily Poll</h2>
                    </div>
                    <button
                      type="submit"
                      disabled={busyAction === 'create-poll'}
                      className="rounded-full bg-gradient-to-r from-brand-blue to-cyan-300 px-5 py-3 text-sm font-black text-brand-bg transition hover:shadow-glow-blue disabled:opacity-50"
                    >
                      {busyAction === 'create-poll' ? 'Publishing...' : 'Publish Poll'}
                    </button>
                  </div>

                  <div className="grid gap-4">
                    <Field label="Question">
                      <input value={pollForm.question} onChange={(event) => setPollForm((current) => ({ ...current, question: event.target.value }))} required className={inputClassName} />
                    </Field>
                    <Field label="Options (one per line)">
                      <textarea value={pollForm.optionsText} onChange={(event) => setPollForm((current) => ({ ...current, optionsText: event.target.value }))} rows={7} required className={textareaClassName} />
                    </Field>
                    <Field label="Expires At">
                      <input type="datetime-local" value={pollForm.expiresAt} onChange={(event) => setPollForm((current) => ({ ...current, expiresAt: event.target.value }))} className={inputClassName} />
                    </Field>
                  </div>

                  <label className="mt-5 inline-flex items-center gap-3 rounded-full border border-brand-border bg-brand-bg px-4 py-2 text-sm text-brand-muted">
                    <input type="checkbox" checked={pollForm.isActive} onChange={(event) => setPollForm((current) => ({ ...current, isActive: event.target.checked }))} className="h-4 w-4 accent-[#00A3FF]" />
                    Publish as active immediately
                  </label>

                  <div className="mt-8 rounded-2xl border border-brand-border bg-brand-bg p-5">
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted">Notes</p>
                    <ul className="mt-3 space-y-2 text-sm text-brand-muted">
                      <li>Each line becomes one poll option.</li>
                      <li>The homepage automatically shows the newest active poll.</li>
                      <li>You can close or delete older polls from the management list below.</li>
                    </ul>
                  </div>
                </form>

                <div className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
                  <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-blue">Manage Polls</p>
                      <h2 className="mt-2 font-display text-3xl font-black">Poll Queue</h2>
                    </div>
                    <button onClick={() => void loadData()} className="rounded-full border border-brand-border px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-muted transition hover:border-brand-blue hover:text-white">
                      Refresh
                    </button>
                  </div>
                  <div className="space-y-4">
                    {polls.map((poll) => (
                      <article key={poll._id} className="rounded-2xl border border-brand-border bg-brand-bg p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] ${poll.isActive ? 'bg-brand-green/10 text-brand-green' : 'bg-brand-border text-brand-muted'}`}>
                                {poll.isActive ? 'Active' : 'Closed'}
                              </span>
                              <span className="rounded-full bg-brand-purple/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-purple">
                                {poll.options.length} options
                              </span>
                            </div>
                            <h3 className="mt-3 text-lg font-bold text-white">{poll.question}</h3>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {poll.options.map((option) => (
                                <span key={option.text} className="rounded-full border border-brand-border px-3 py-1 text-xs text-brand-muted">
                                  {option.text} · {option.votes}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => void togglePoll(poll._id, poll.isActive)}
                              disabled={busyAction === `toggle-poll-${poll._id}`}
                              className="rounded-full border border-brand-blue/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-blue transition hover:bg-brand-blue/10 disabled:opacity-50"
                            >
                              {poll.isActive ? 'Close' : 'Activate'}
                            </button>
                            <button
                              onClick={() => void deletePoll(poll._id)}
                              disabled={busyAction === `delete-poll-${poll._id}`}
                              className="rounded-full border border-red-500/30 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                    {polls.length === 0 && <EmptyState label="No polls yet." />}
                  </div>
                </div>
              </>
            )}

            {activeSection !== 'posts' && activeSection !== 'polls' && (
              <SiteContentEditor
                title={sidebarSections.find((section) => section.id === activeSection)?.label ?? 'Site Content'}
                description="Edit the JSON array for this dynamic homepage block. Changes are stored in MongoDB and reflected on the public site after save."
                value={siteEditors[activeSection]}
                onChange={(value) => setSiteEditorValue(activeSection, value)}
                onSave={() => void saveSiteSection(activeSection)}
                isSaving={busyAction === `save-${activeSection}`}
              />
            )}
          </div>
        </section>
      </div>
    </main>
  )
}

function SiteContentEditor({
  title,
  description,
  value,
  onChange,
  onSave,
  isSaving,
}: {
  title: string
  description: string
  value: string
  onChange: (value: string) => void
  onSave: () => void
  isSaving: boolean
}) {
  return (
    <section className="rounded-3xl border border-brand-border bg-brand-card p-8 shadow-card">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-green">Dynamic Content</p>
          <h2 className="mt-2 font-display text-3xl font-black">{title}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-brand-muted">{description}</p>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="rounded-full bg-brand-accent px-5 py-3 text-sm font-black uppercase tracking-[0.18em] text-brand-bg transition hover:shadow-glow-green disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Section'}
        </button>
      </div>

      <label>
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-brand-muted">JSON Array</span>
        <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={22} className={textareaClassName} spellCheck={false} />
      </label>
    </section>
  )
}

function Field({ children, fullWidth = false, label }: { children: React.ReactNode; fullWidth?: boolean; label: string }) {
  return (
    <label className={fullWidth ? 'md:col-span-2' : undefined}>
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.2em] text-brand-muted">{label}</span>
      {children}
    </label>
  )
}

function StatCard({ accent, label, value }: { accent: 'gold' | 'blue' | 'green' | 'purple'; label: string; value: string }) {
  const accentClass = {
    gold: 'border-brand-gold/30 bg-brand-gold/10 text-brand-gold',
    blue: 'border-brand-blue/30 bg-brand-blue/10 text-brand-blue',
    green: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
    purple: 'border-brand-purple/30 bg-brand-purple/10 text-brand-purple',
  }[accent]

  return (
    <div className={`rounded-2xl border px-4 py-3 ${accentClass}`}>
      <div className="font-display text-3xl font-black">{value}</div>
      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em]">{label}</div>
    </div>
  )
}

function EmptyState({ label }: { label: string }) {
  return <div className="rounded-2xl border border-dashed border-brand-border px-5 py-10 text-center text-sm text-brand-muted">{label}</div>
}

const inputClassName = 'w-full rounded-2xl border border-brand-border bg-brand-bg px-4 py-3 text-sm text-white outline-none transition placeholder:text-brand-muted focus:border-brand-blue'
const textareaClassName = 'w-full rounded-2xl border border-brand-border bg-brand-bg px-4 py-3 text-sm text-white outline-none transition placeholder:text-brand-muted focus:border-brand-blue'