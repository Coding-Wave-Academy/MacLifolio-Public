import { useState, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'

const UBUNTU_SIDEBAR_APPS = [
  { id: 'finder', winId: 'finder', location: 'work', icon: '/images/finder.png', label: 'Files' },
  { id: 'terminal', winId: 'terminal', icon: '/images/terminal.png', label: 'Terminal' },
  { id: 'about', winId: 'finder', location: 'about', icon: '/icons/user.svg', label: 'About', badge: 'purple' },
  { id: 'photos', winId: 'photos', icon: '/images/photos.png', label: 'Design' },
  { id: 'safari', winId: 'safari', icon: '/images/safari.png', label: 'Lab Notes' },
  { id: 'contact', winId: 'contact', icon: '/images/contact.png', label: 'Contact' },
  { id: 'trash', winId: 'finder', location: 'trash', icon: '/images/trash.png', label: 'Trash' },
]

// all apps shown in the "Show Applications" grid
const ALL_APPS = [
  ...UBUNTU_SIDEBAR_APPS,
  { id: 'resume', winId: 'resume', icon: '/images/pdf.png', label: 'Resume' },
]

const UbuntuDock = () => {
  const { os, appsOpen, setAppsOpen } = useOs()
  const { openWindow, isOpen, isMinimized, activeWindow, focusWindow } = useWindows()
  const [query, setQuery] = useState('')
  const dockRef = useRef(null)
  const gridRef = useRef(null)
  const itemRefs = useRef({})

  useGSAP(
    () => {
      if (os !== 'linux' || !dockRef.current) return
      gsap.fromTo(
        dockRef.current,
        { x: -60, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
      )
    },
    { dependencies: [os] },
  )

  useGSAP(
    () => {
      if (!appsOpen || !gridRef.current) return
      const cards = gridRef.current.querySelectorAll('.ubuntu-appgrid__app')
      gsap.fromTo(
        gridRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: 'power2.out' },
      )
      gsap.fromTo(
        cards,
        { scale: 0.78, y: 18, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'back.out(1.5)' },
      )
    },
    { dependencies: [appsOpen], scope: gridRef },
  )

  if (os !== 'linux') return null

  const filteredApps = ALL_APPS.filter((app) =>
    app.label.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const handleApp = (app) => {
    const el = itemRefs.current[app.id]
    if (el) {
      gsap.fromTo(
        el,
        { x: 6 },
        { x: 0, duration: 0.32, ease: 'bounce.out', overwrite: 'auto' },
      )
    }
    setAppsOpen(false)
    setQuery('')

    if (app.winId === 'finder') {
      openWindow('finder', { folder: null, location: app.location || 'work' })
      return
    }
    if (isOpen(app.winId) && !isMinimized(app.winId)) {
      focusWindow(app.winId)
    } else {
      openWindow(app.winId)
    }
  }

  return (
    <>
      {appsOpen && (
        <div ref={gridRef} className="ubuntu-appgrid" onClick={() => setAppsOpen(false)}>
          <div className="ubuntu-appgrid__panel" onClick={(e) => e.stopPropagation()}>
            <input
              className="ubuntu-appgrid__search"
              placeholder="Type to search…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <div className="ubuntu-appgrid__grid">
              {filteredApps.map((app) => (
                <button
                  type="button"
                  key={app.id}
                  className="ubuntu-appgrid__app"
                  onClick={() => handleApp(app)}
                >
                  <span className={app.badge ? `ubuntu-dock__badge ubuntu-dock__badge--${app.badge}` : ''}>
                    <img src={app.icon} alt="" />
                  </span>
                  <span>{app.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <aside ref={dockRef} className="ubuntu-dock" aria-label="Ubuntu sidebar">
        <div className="ubuntu-dock__apps">
          {UBUNTU_SIDEBAR_APPS.map((app) => {
            const running = app.winId && isOpen(app.winId) && (app.id === app.winId || app.id === 'finder')
            const isActive = activeWindow === app.winId && (app.id === app.winId || app.id === 'finder')
            return (
              <button
                ref={(el) => {
                  itemRefs.current[app.id] = el
                }}
                type="button"
                key={app.id}
                className={`ubuntu-dock__item ${running ? 'ubuntu-dock__item--running' : ''} ${
                  isActive ? 'ubuntu-dock__item--active' : ''
                }`}
                onClick={() => handleApp(app)}
                aria-label={app.label}
              >
                <span className={app.badge ? `ubuntu-dock__badge ubuntu-dock__badge--${app.badge}` : ''}>
                  <img src={app.icon} alt="" />
                </span>
                <span className="ubuntu-dock__tooltip">{app.label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className={`ubuntu-dock__item ubuntu-dock__showapps ${appsOpen ? 'ubuntu-dock__showapps--active' : ''}`}
          onClick={() => setAppsOpen((s) => !s)}
          aria-label="Show Applications"
        >
          <span className="ubuntu-dock__grid-icon">
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} />
            ))}
          </span>
          <span className="ubuntu-dock__tooltip">Show Applications</span>
        </button>
      </aside>
    </>
  )
}

export default UbuntuDock