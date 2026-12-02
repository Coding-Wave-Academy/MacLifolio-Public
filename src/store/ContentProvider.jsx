import { useState, useEffect, useCallback } from 'react'
import { ContentContext } from './contentContext'
import { supabase, isSupabaseConfigured } from '#lib/supabase'
import {
  blogPosts as defaultBlogPosts,
  techStack as defaultTechStack,
  gallery as defaultGallery,
  socials as defaultSocials,
  locations as defaultLocations,
} from '#constants'

const LOCAL_STORAGE_KEY = 'maclifolio-cms-cache'

const DEFAULT_PROFILE = {
  name: 'Kandi',
  role: 'Product Manager & UI/UX Designer',
  location: 'Buea, Cameroon',
  bio: "I design products and I'm learning to defend them. Product manager and UI/UX designer in Buea, Cameroon.",
  status: 'Taking freelance design work',
  avatarUrl: '/images/adrian.jpg',
  resumeUrl: '/files/resume.pdf',
  building: 'spot-the-phish',
  learning: 'Blue team: SOC and AppSec',
  upNext: 'juice-shop-assessment',
  headingTowards: 'Cloud security, then DevSecOps',
}

const DEFAULT_CONTENT = {
  profile: DEFAULT_PROFILE,
  blogPosts: defaultBlogPosts,
  techStack: defaultTechStack,
  gallery: defaultGallery,
  socials: defaultSocials,
  projects: defaultLocations.work?.children || [],
}

function readLocalCache() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function ContentProvider({ children }) {
  const [content, setContent] = useState(() => {
    const cached = readLocalCache()
    return cached ? { ...DEFAULT_CONTENT, ...cached } : DEFAULT_CONTENT
  })
  const [loading, setLoading] = useState(isSupabaseConfigured)

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.from('portfolio_content').select('key, data')
      if (!error && data?.length) {
        const merged = { ...DEFAULT_CONTENT }
        data.forEach((row) => {
          if (row.key in merged && row.data) {
            merged[row.key] = row.data
          }
        })
        setContent(merged)
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged))
        } catch {
          /* ignore */
        }
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let active = true
    supabase
      .from('portfolio_content')
      .select('key, data')
      .then(({ data, error }) => {
        if (!active) return
        if (!error && data?.length) {
          const merged = { ...DEFAULT_CONTENT }
          data.forEach((row) => {
            if (row.key in merged && row.data) {
              merged[row.key] = row.data
            }
          })
          setContent(merged)
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged))
          } catch {
            /* ignore */
          }
        }
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const saveSection = useCallback(async (key, data) => {
    setContent((prev) => {
      const next = { ...prev, [key]: data }
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
      return next
    })

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('portfolio_content')
        .upsert({ key, data, updated_at: new Date().toISOString() }, { onConflict: 'key' })
      if (error) throw error
    }
  }, [])

  const uploadAsset = useCallback(async (file, folder = 'uploads') => {
    if (!isSupabaseConfigured || !supabase) {
      // Local preview fallback using object URL when Supabase isn't configured yet
      return URL.createObjectURL(file)
    }
    const ext = file.name.split('.').pop()
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage
      .from('portfolio-assets')
      .upload(path, file, { upsert: true })
    if (error) throw error
    const { data } = supabase.storage.from('portfolio-assets').getPublicUrl(path)
    return data.publicUrl
  }, [])

  return (
    <ContentContext.Provider
      value={{
        content,
        loading,
        isSupabaseConfigured,
        saveSection,
        uploadAsset,
        refresh,
      }}
    >
      {children}
    </ContentContext.Provider>
  )
}
