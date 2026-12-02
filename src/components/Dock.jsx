import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { dockApps } from '#constants'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'

// map dock app ids to window ids
const APP_TO_WINDOW = {
  finder: 'finder',
  safari: 'safari',
  photos: 'photos',
  contact: 'contact',
  terminal: 'terminal',
}

const Dock = () => {
  const { os } = useOs()
  const { openWindow, isOpen, isMinimized, focusWindow } = useWindows()
  const dockRef = useRef(null)
  const iconsRef = useRef([])

  useGSAP(
    () => {
      if (os !== 'mac' || !dockRef.current) return
      gsap.fromTo(
        dockRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'back.out(1.4)' },
      )
    },
    { dependencies: [os] },
  )

  if (os !== 'mac') return null

  const handleMouseMove = (e) => {
    iconsRef.current.forEach((el) => {
      if (!el) return
      const rect = el.getBoundingClientRect()
      const center = rect.left + rect.width / 2
      const distance = Math.abs(e.clientX - center)
      const maxDist = 130
      const intensity = Math.max(0, 1 - distance / maxDist)
      const scale = 1 + intensity * 0.42
      const y = -intensity * 10

      gsap.to(el, {
        scale,
        y,
        duration: 0.2,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    })
  }

  const handleMouseLeave = () => {
    iconsRef.current.forEach((el) => {
      if (!el) return
      gsap.to(el, {
        scale: 1,
        y: 0,
        duration: 0.35,
        ease: 'elastic.out(1, 0.6)',
        overwrite: 'auto',
      })
    })
  }

  const handleClick = (app, idx) => {
    const iconEl = iconsRef.current[idx]
    if (iconEl) {
      gsap.fromTo(
        iconEl,
        { y: -14 },
        { y: 0, duration: 0.45, ease: 'bounce.out', overwrite: 'auto' },
      )
    }

    if (!app.canOpen) return
    const winId = APP_TO_WINDOW[app.id]
    if (!winId) return
    if (isOpen(winId) && !isMinimized(winId)) {
      focusWindow(winId)
    } else {
      openWindow(winId)
    }
  }

  return (
    <div id="dock" ref={dockRef}>
      <ul
        className="dock-container"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {dockApps.map((app, idx) => {
          const winId = APP_TO_WINDOW[app.id]
          const running = winId && isOpen(winId)
          return (
            <li key={app.id} className="dock-icon">
              <button
                ref={(el) => {
                  iconsRef.current[idx] = el
                }}
                type="button"
                aria-label={app.name}
                className="dock-icon__btn"
                onClick={() => handleClick(app, idx)}
              >
                <img src={`/images/${app.icon}`} alt={app.name} />
                <span className="dock-tooltip">{app.name}</span>
              </button>
              <span className={`dock-dot ${running ? 'dock-dot--on' : ''}`} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default Dock