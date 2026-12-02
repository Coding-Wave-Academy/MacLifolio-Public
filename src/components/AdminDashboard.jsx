import { useState, useEffect } from 'react'
import { supabase } from '#lib/supabase'
import { useContent } from '#store/contentContext'
import { useMfaGate } from '#store/useMfaGate'
import { MfaEnroll, MfaChallenge } from '#components/CmsMfa'

const TABS = [
  { id: 'profile', label: 'Profile & Resume' },
  { id: 'projects', label: 'Projects' },
  { id: 'articles', label: 'Lab Notes' },
  { id: 'skills', label: 'Skills & Socials' },
  { id: 'gallery', label: 'Gallery' },
]

const AdminDashboard = ({ onExit }) => {
  const { content, isSupabaseConfigured, saveSection, uploadAsset } = useContent()
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [activeTab, setActiveTab] = useState('profile')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  // Editable local drafts
  const [profile, setProfile] = useState(content.profile)
  const [projects, setProjects] = useState(content.projects)
  const [blogPosts, setBlogPosts] = useState(content.blogPosts)
  const [techStack, setTechStack] = useState(content.techStack)
  const [socials, setSocials] = useState(content.socials)
  const [gallery, setGallery] = useState(content.gallery)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => sub.subscription.unsubscribe()
  }, [isSupabaseConfigured])

  // 2FA gate — must run before any early returns (rules of hooks)
  const mfa = useMfaGate(session, isSupabaseConfigured)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  const handleSignIn = async (e) => {
    e.preventDefault()
    setAuthError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setAuthError(error.message)
  }

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut()
  }

  const handleSave = async (key, value) => {
    setSaving(true)
    try {
      await saveSection(key, value)
      showToast(
        isSupabaseConfigured ? `Saved ${key} to Supabase` : `Saved ${key} locally (preview mode)`,
      )
    } catch (err) {
      showToast(`Error: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async (file, folder, onUrl) => {
    if (!file) return
    setSaving(true)
    try {
      const url = await uploadAsset(file, folder)
      onUrl(url)
      showToast('File uploaded')
    } catch (err) {
      showToast(`Upload failed: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  if (isSupabaseConfigured && !session) {
    return (
      <div className="cms-auth">
        <form className="cms-auth__card" onSubmit={handleSignIn}>
          <h1>Kandi&apos;s PC · CMS</h1>
          <p>Sign in with your Supabase admin account to manage portfolio content.</p>
          {authError && <div className="cms-auth__err">{authError}</div>}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <div className="cms-auth__actions">
            <button type="button" className="cms-btn cms-btn--ghost" onClick={onExit}>
              ← Back to Desktop
            </button>
            <button type="submit" className="cms-btn cms-btn--primary">
              Sign In
            </button>
          </div>
        </form>
      </div>
    )
  }

  // ---- 2FA gate ----
  if (isSupabaseConfigured && session) {
    if (mfa.status === 'loading') {
      return (
        <div className="cms-auth">
          <div className="cms-auth__card cms-mfa">
            <h1>Checking security…</h1>
            <p>Verifying your two-factor authentication status.</p>
            <div className="cms-mfa__spinner" aria-label="Loading" />
          </div>
        </div>
      )
    }

    if (mfa.status === 'enroll') {
      return (
        <MfaEnroll
          onVerified={() => mfa.recheck()}
          onCancel={() => {
            if (typeof onExit === 'function') onExit()
            else handleSignOut()
          }}
        />
      )
    }

    if (mfa.status === 'challenge') {
      return (
        <MfaChallenge
          factorId={mfa.factorId}
          onVerified={() => mfa.recheck()}
          onSignOut={handleSignOut}
        />
      )
    }
  }

  return (
    <div className="cms-shell">
      <header className="cms-header">
        <div className="cms-header__left">
          <strong>Portfolio CMS</strong>
          <span className={`cms-pill ${isSupabaseConfigured ? 'cms-pill--live' : ''}`}>
            {isSupabaseConfigured ? 'Supabase Connected' : 'Local Preview Mode'}
          </span>
          {isSupabaseConfigured && session && mfa.status === 'verified' && (
            <span className="cms-pill cms-pill--live">2FA ✓</span>
          )}
        </div>
        <div className="cms-header__right">
          {toast && <span className="cms-toast">{toast}</span>}
          {isSupabaseConfigured && session && (
            <button type="button" className="cms-btn cms-btn--ghost" onClick={handleSignOut}>
              Sign Out
            </button>
          )}
          <button type="button" className="cms-btn cms-btn--primary" onClick={onExit}>
            ← Back to Desktop
          </button>
        </div>
      </header>

      {!isSupabaseConfigured && (
        <div className="cms-banner">
          <strong>Setup Note:</strong> Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code> and run{' '}
          <code>supabase/schema.sql</code> to persist changes &amp; file uploads in the cloud.
          Changes currently save to your browser&apos;s <code>localStorage</code> for preview.
        </div>
      )}

      <div className="cms-layout">
        <nav className="cms-nav">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`cms-nav__item ${activeTab === t.id ? 'cms-nav__item--active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <main className="cms-main">
          {activeTab === 'profile' && (
            <section className="cms-panel">
              <h2>Profile &amp; Resume</h2>
              <div className="cms-grid">
                <label>
                  Name
                  <input
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  />
                </label>
                <label>
                  Role
                  <input
                    value={profile.role}
                    onChange={(e) => setProfile({ ...profile, role: e.target.value })}
                  />
                </label>
                <label>
                  Location
                  <input
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  />
                </label>
                <label>
                  Status Badge
                  <input
                    value={profile.status}
                    onChange={(e) => setProfile({ ...profile, status: e.target.value })}
                  />
                </label>
              </div>

              <label className="cms-full">
                Bio
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                />
              </label>

              <div className="cms-grid">
                <label>
                  Currently Building
                  <input
                    value={profile.building}
                    onChange={(e) => setProfile({ ...profile, building: e.target.value })}
                  />
                </label>
                <label>
                  Learning
                  <input
                    value={profile.learning}
                    onChange={(e) => setProfile({ ...profile, learning: e.target.value })}
                  />
                </label>
                <label>
                  Up Next
                  <input
                    value={profile.upNext}
                    onChange={(e) => setProfile({ ...profile, upNext: e.target.value })}
                  />
                </label>
                <label>
                  Heading Towards
                  <input
                    value={profile.headingTowards}
                    onChange={(e) => setProfile({ ...profile, headingTowards: e.target.value })}
                  />
                </label>
              </div>

              <div className="cms-grid">
                <label>
                  Avatar Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], 'avatars', (url) =>
                        setProfile((p) => ({ ...p, avatarUrl: url })),
                      )
                    }
                  />
                </label>
                <label>
                  Resume PDF ({profile.resumeUrl})
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], 'resume', (url) =>
                        setProfile((p) => ({ ...p, resumeUrl: url })),
                      )
                    }
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('profile', profile)}
              >
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
            </section>
          )}

          {activeTab === 'projects' && (
            <section className="cms-panel">
              <div className="cms-panel__head">
                <h2>Projects ({projects.length})</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn--ghost"
                  onClick={() =>
                    setProjects([
                      ...projects,
                      {
                        id: Date.now(),
                        name: 'New Project',
                        icon: '/images/folder.png',
                        kind: 'folder',
                        children: [],
                      },
                    ])
                  }
                >
                  + Add Project
                </button>
              </div>

              <div className="cms-list">
                {projects.map((proj, idx) => (
                  <div key={proj.id} className="cms-item">
                    <input
                      value={proj.name}
                      onChange={(e) => {
                        const next = [...projects]
                        next[idx] = { ...proj, name: e.target.value }
                        setProjects(next)
                      }}
                    />
                    <button
                      type="button"
                      className="cms-btn cms-btn--danger"
                      onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('projects', projects)}
              >
                {saving ? 'Saving…' : 'Save Projects'}
              </button>
            </section>
          )}

          {activeTab === 'articles' && (
            <section className="cms-panel">
              <div className="cms-panel__head">
                <h2>Lab Notes &amp; Articles ({blogPosts.length})</h2>
                <button
                  type="button"
                  className="cms-btn cms-btn--ghost"
                  onClick={() =>
                    setBlogPosts([
                      ...blogPosts,
                      {
                        id: Date.now(),
                        date: new Date().toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        }),
                        title: 'New Lab Note',
                        image: '/images/blog1.png',
                        link: 'https://example.com',
                      },
                    ])
                  }
                >
                  + Add Article
                </button>
              </div>

              <div className="cms-list">
                {blogPosts.map((post, idx) => (
                  <div key={post.id} className="cms-card-edit">
                    <div className="cms-grid">
                      <label>
                        Title
                        <input
                          value={post.title}
                          onChange={(e) => {
                            const next = [...blogPosts]
                            next[idx] = { ...post, title: e.target.value }
                            setBlogPosts(next)
                          }}
                        />
                      </label>
                      <label>
                        Date
                        <input
                          value={post.date}
                          onChange={(e) => {
                            const next = [...blogPosts]
                            next[idx] = { ...post, date: e.target.value }
                            setBlogPosts(next)
                          }}
                        />
                      </label>
                      <label>
                        URL
                        <input
                          value={post.link}
                          onChange={(e) => {
                            const next = [...blogPosts]
                            next[idx] = { ...post, link: e.target.value }
                            setBlogPosts(next)
                          }}
                        />
                      </label>
                      <label>
                        Cover Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleUpload(e.target.files?.[0], 'articles', (url) => {
                              const next = [...blogPosts]
                              next[idx] = { ...post, image: url }
                              setBlogPosts(next)
                            })
                          }
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      className="cms-btn cms-btn--danger"
                      onClick={() => setBlogPosts(blogPosts.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('blogPosts', blogPosts)}
              >
                {saving ? 'Saving…' : 'Save Articles'}
              </button>
            </section>
          )}

          {activeTab === 'skills' && (
            <section className="cms-panel">
              <h2>Tech Stack</h2>
              <div className="cms-list">
                {techStack.map((group, idx) => (
                  <div key={group.category} className="cms-card-edit">
                    <div className="cms-grid">
                      <label>
                        Category
                        <input
                          value={group.category}
                          onChange={(e) => {
                            const next = [...techStack]
                            next[idx] = { ...group, category: e.target.value }
                            setTechStack(next)
                          }}
                        />
                      </label>
                      <label>
                        Items (comma-separated)
                        <input
                          value={group.items.join(', ')}
                          onChange={(e) => {
                            const next = [...techStack]
                            next[idx] = {
                              ...group,
                              items: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                            setTechStack(next)
                          }}
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('techStack', techStack)}
              >
                {saving ? 'Saving…' : 'Save Skills'}
              </button>

              <h2 style={{ marginTop: '2rem' }}>Social Links</h2>
              <div className="cms-list">
                {socials.map((soc, idx) => (
                  <div key={soc.id} className="cms-item">
                    <input
                      value={soc.text}
                      onChange={(e) => {
                        const next = [...socials]
                        next[idx] = { ...soc, text: e.target.value }
                        setSocials(next)
                      }}
                    />
                    <input
                      value={soc.link}
                      onChange={(e) => {
                        const next = [...socials]
                        next[idx] = { ...soc, link: e.target.value }
                        setSocials(next)
                      }}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('socials', socials)}
              >
                {saving ? 'Saving…' : 'Save Socials'}
              </button>
            </section>
          )}

          {activeTab === 'gallery' && (
            <section className="cms-panel">
              <div className="cms-panel__head">
                <h2>Gallery ({gallery.length})</h2>
                <label className="cms-btn cms-btn--ghost" style={{ cursor: 'pointer' }}>
                  + Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) =>
                      handleUpload(e.target.files?.[0], 'gallery', (url) =>
                        setGallery((g) => [...g, { id: Date.now(), img: url }]),
                      )
                    }
                  />
                </label>
              </div>

              <div className="cms-gallery">
                {gallery.map((item, idx) => (
                  <div key={item.id} className="cms-gallery__item">
                    <img src={item.img} alt="" />
                    <button
                      type="button"
                      className="cms-btn cms-btn--danger"
                      onClick={() => setGallery(gallery.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={saving}
                className="cms-btn cms-btn--primary"
                onClick={() => handleSave('gallery', gallery)}
              >
                {saving ? 'Saving…' : 'Save Gallery'}
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminDashboard
