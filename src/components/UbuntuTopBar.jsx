import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'
import ThemeToggle from '#components/ThemeToggle'

const UbuntuTopBar = () => {
  const { os, toggle, appsOpen, setAppsOpen } = useOs()
  const { closeAllWindows } = useWindows()
  const [now, setNow] = useState(new Date())
  const [menuOpen, setMenuOpen] = useState(false)
  const barRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useGSAP(
    () => {
      if (os !== 'linux' || !barRef.current) return
      gsap.fromTo(
        barRef.current,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
      )
    },
    { dependencies: [os] },
  )

  useGSAP(
    () => {
      if (!menuOpen || !menuRef.current) return
      gsap.fromTo(
        menuRef.current,
        { y: -8, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.2, ease: 'power2.out' },
      )
    },
    { dependencies: [menuOpen] },
  )

  if (os !== 'linux') return null

  const dateStr = now
    .toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    })
    .replace(',', '')

  const timeStr = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  return (
    <header ref={barRef} className="ubuntu-topbar">
      <div className="ubuntu-topbar__left">
        <button
          type="button"
          className={`ubuntu-topbar__activities ${appsOpen ? 'ubuntu-topbar__activities--active' : ''}`}
          onClick={() => setAppsOpen((v) => !v)}
        >
          Activities
        </button>
      </div>

      <div className="ubuntu-topbar__center">
        <span className="ubuntu-topbar__brand">Kandi&apos;s PC</span>
        <span className="ubuntu-topbar__sep">·</span>
        <span className="ubuntu-topbar__datetime">
          {dateStr} {timeStr}
        </span>
      </div>

      <div className="ubuntu-topbar__right">
        <ThemeToggle />
        <button
          type="button"
          className="ubuntu-topbar__icon-btn"
          onClick={() => setAppsOpen((v) => !v)}
          aria-label="Search applications"
        >
          <img src="/icons/search.svg" alt="" className="ubuntu-topbar__icon" />
        </button>
        <button
          type="button"
          className="ubuntu-topbar__system-btn"
          onClick={() => setMenuOpen((m) => !m)}
          aria-label="System menu"
        >
          <span className="ubuntu-topbar__power">⏻</span>
        </button>

        {menuOpen && (
          <div ref={menuRef} className="ubuntu-quick-settings">
            <div className="ubuntu-quick-settings__row">
              <span>OS Mode</span>
              <button
                type="button"
                className="ubuntu-quick-settings__pill"
                onClick={() => {
                  setMenuOpen(false)
                  toggle()
                }}
              >
                Switch to macOS
              </button>
            </div>
            <div className="ubuntu-quick-settings__row">
              <span>Workspace</span>
              <button
                type="button"
                className="ubuntu-quick-settings__pill"
                onClick={() => {
                  closeAllWindows()
                  setMenuOpen(false)
                }}
              >
                Close All Windows
              </button>
            </div>
            <div className="ubuntu-quick-settings__row">
              <span>Content</span>
              <button
                type="button"
                className="ubuntu-quick-settings__pill"
                onClick={() => {
                  setMenuOpen(false)
                  window.location.hash = '#/admin'
                }}
              >
                Open CMS
              </button>
            </div>
            <div className="ubuntu-quick-settings__meta">
              <span>Ubuntu 24.04 LTS · GNOME 46</span>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default UbuntuTopBar