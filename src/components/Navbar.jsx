import { navLinks, navIcons, locations } from '#constants'
import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'
import ThemeToggle from '#components/ThemeToggle'

const NAV_ACTION = {
  About: { win: 'finder', data: { folder: null, location: 'about' } },
  Projects: { win: 'finder', data: { folder: null, location: 'work' } },
  Designs: { win: 'photos' },
  'Lab Notes': { win: 'safari' },
  Contact: { win: 'contact' },
}

const SPOTLIGHT_ITEMS = [
  { id: 'finder', label: 'Portfolio (Finder)', kind: 'App', icon: '/images/finder.png', win: 'finder' },
  { id: 'safari', label: 'Lab Notes & Articles', kind: 'App', icon: '/images/safari.png', win: 'safari' },
  { id: 'photos', label: 'Designs & Gallery', kind: 'App', icon: '/images/photos.png', win: 'photos' },
  { id: 'terminal', label: 'Skills & Terminal', kind: 'App', icon: '/images/terminal.png', win: 'terminal' },
  { id: 'contact', label: 'Contact Kandi', kind: 'App', icon: '/images/contact.png', win: 'contact' },
  { id: 'resume', label: 'Resume.pdf', kind: 'Document', icon: '/images/pdf.png', win: 'resume' },
  ...(locations.work?.children || []).map((proj) => ({
    id: `proj-${proj.id}`,
    label: proj.name,
    kind: 'Project',
    icon: proj.icon,
    win: 'finder',
    data: { folder: proj },
  })),
]

const Navbar = () => {
  const { os } = useOs()
  const { openWindow } = useWindows()
  const [now, setNow] = useState(new Date())
  const [activePopover, setActivePopover] = useState(null) // 'wifi' | 'search' | 'user' | null
  const [wifiOn, setWifiOn] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const navRef = useRef(null)
  const popoverRef = useRef(null)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useGSAP(
    () => {
      if (os !== 'mac' || !navRef.current) return
      gsap.fromTo(
        navRef.current,
        { y: -28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
      )
    },
    { dependencies: [os] },
  )

  useGSAP(
    () => {
      if (!activePopover || !popoverRef.current) return
      gsap.fromTo(
        popoverRef.current,
        { y: -10, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.24, ease: 'power3.out' },
      )
    },
    { dependencies: [activePopover] },
  )

  const togglePopover = (key) => {
    setActivePopover((prev) => (prev === key ? null : key))
    setSearchQuery('')
  }

  const iconKeyMap = { 1: 'wifi', 2: 'search', 3: 'user' }

  const filteredSpotlight = SPOTLIGHT_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  )

  const handleSpotlightSelect = (item) => {
    openWindow(item.win, item.data)
    setActivePopover(null)
    setSearchQuery('')
  }

  const formattedDate = now
    .toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    .replace(',', '')

  return (
    <>
      <nav ref={navRef} className="mac-navbar">
        {/* left side */}
        <div>
          <img src="/images/logo.svg" alt="logo" />
          <p className="font-bold">Kandi&apos;s PC</p>
          <ul>
            {navLinks.map(({ id, name }) => {
              const target = NAV_ACTION[name]
              return (
                <li key={id}>
                  <button
                    type="button"
                    className="mac-navbar__link"
                    onClick={() => openWindow(target?.win || 'finder', target?.data)}
                  >
                    {name}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* right side */}
        <div>
          <ul>
            {navIcons.map(({ id, img }) => {
              const key = iconKeyMap[id]
              const isActive = activePopover === key
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`mac-navbar__icon-btn ${isActive ? 'mac-navbar__icon-btn--active' : ''}`}
                    onClick={() => togglePopover(key)}
                    aria-label={key}
                  >
                    <img src={img} alt="" />
                  </button>
                </li>
              )
            })}
          </ul>
          <ThemeToggle />
          <span className="mac-navbar__clock">{formattedDate}</span>
        </div>
      </nav>

      {activePopover === 'wifi' && os === 'mac' && (
        <div ref={popoverRef} className="mac-popover mac-popover--wifi">
          <div className="mac-popover__head">
            <strong>Wi-Fi</strong>
            <button
              type="button"
              className={`mac-switch ${wifiOn ? 'mac-switch--on' : ''}`}
              onClick={() => setWifiOn((v) => !v)}
              aria-label="Toggle Wi-Fi"
            >
              <span />
            </button>
          </div>
          <div className="mac-popover__row">
            <span>{wifiOn ? 'Kandi-5G' : 'Wi-Fi Off'}</span>
            <span className="mac-popover__status">{wifiOn ? 'Connected' : 'Disconnected'}</span>
          </div>
          <div className="mac-popover__meta">
            {wifiOn ? 'Signal: Excellent · Buea, Cameroon' : 'Turn on Wi-Fi to browse networks'}
          </div>
        </div>
      )}

      {activePopover === 'user' && os === 'mac' && (
        <div ref={popoverRef} className="mac-popover mac-popover--user">
          <div className="mac-user__head">
            <img src="/images/adrian.jpg" alt="Kandi" className="mac-user__avatar" />
            <div>
              <strong>Kandi</strong>
              <p>Product Manager &amp; UI/UX Designer</p>
            </div>
          </div>
          <p className="mac-user__bio">
            Designing thoughtful products in Buea, Cameroon &amp; learning blue-team security.
          </p>
          <div className="mac-user__actions">
            <button
              type="button"
              onClick={() => {
                openWindow('resume')
                setActivePopover(null)
              }}
            >
              Resume
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => {
                openWindow('contact')
                setActivePopover(null)
              }}
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setActivePopover(null)
                window.location.hash = '#/admin'
              }}
            >
              CMS
            </button>
          </div>
        </div>
      )}

      {activePopover === 'search' && os === 'mac' && (
        <div className="mac-spotlight-backdrop" onClick={() => setActivePopover(null)}>
          <div
            ref={popoverRef}
            className="mac-spotlight"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mac-spotlight__input-wrap">
              <img src="/icons/search.svg" alt="" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredSpotlight[0]) {
                    handleSpotlightSelect(filteredSpotlight[0])
                  }
                  if (e.key === 'Escape') {
                    setActivePopover(null)
                  }
                }}
                placeholder="Spotlight Search — apps, projects, resume…"
                autoFocus
              />
            </div>
            <ul className="mac-spotlight__list">
              {filteredSpotlight.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => handleSpotlightSelect(item)}>
                    <img src={item.icon} alt="" />
                    <span>{item.label}</span>
                    <small>{item.kind}</small>
                  </button>
                </li>
              ))}
              {filteredSpotlight.length === 0 && (
                <li className="mac-spotlight__empty">No matching apps or projects</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar