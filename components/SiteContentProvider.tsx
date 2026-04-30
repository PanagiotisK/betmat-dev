'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { SiteContentData } from '@/lib/siteContent'

type SiteContentContextValue = {
  content: SiteContentData | null
}

const SiteContentContext = createContext<SiteContentContextValue | undefined>(undefined)

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContentData | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchContent = async () => {
      try {
        const response = await fetch('/api/site-content', { cache: 'no-store' })
        const payload = await response.json()

        if (!cancelled && response.ok && payload.success) {
          setContent(payload.data)
        }
      } catch {
        if (!cancelled) {
          setContent(null)
        }
      }
    }

    void fetchContent()

    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(() => ({ content }), [content])

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const context = useContext(SiteContentContext)

  if (!context) {
    throw new Error('useSiteContent must be used within SiteContentProvider')
  }

  return context
}