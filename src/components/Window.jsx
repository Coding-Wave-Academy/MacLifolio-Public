import { useRef, useState, useEffect } from 'react'
import gsap from 'gsap'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'

// treat narrow viewports as "mobile" — windows become full-screen and aren't draggable
const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches

/**
 * Reusable, draggable window chrome with smooth GSAP open, close,
 * enlarge (maximize/restore), and macOS Genie-style minimize animations.
 */
const Window = ({ id, title, icon, children, className = '', initialPosition }) => {
  const { focusWindow, closeWindow, minimizeWindow, windows } = useWindows()
  const { os: activeOs } = useOs()

  const win = windows[id]
  const zIndex = win?.zIndex ?? 1
  const minimized = Boolean(win?.minimized)

  const [isMobile, setIsMobile] = useState(isMobileViewport)
  const [pos, setPos] = useState(initialPosition || { x: 120, y: 90 })
  const [maximized, setMaximized] = useState(false)
  const dragState = useRef(null)
  const windowRef = useRef(null)
  const wasMinimized = useRef(false)
  const savedSize = useRef(null)

  // keep mobile state in sync with viewport size changes
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)')
    const handler = () => setIsMobile(mq.matches)
    handler()
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  // Smooth GSAP pop-up entrance (skip position offset on mobile — CSS positions windows)
  useEffect(() => {
    const el = windowRef.current
    if (!el) return
    if (isMobileViewport()) {
      gsap.fromTo(
        el,
        { scale: 0.96, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.32, ease: 'power3.out' },
      )
      return
    }
    gsap.set(el, { x: pos.x, y: pos.y, transformOrigin: 'center center' })
    gsap.fromTo(
      el,
      { scale: 0.92, opacity: 0, y: pos.y + 18 },
      { scale: 1, opacity: 1, y: pos.y, duration: 0.36, ease: 'power3.out' },
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Smooth GSAP restore from minimized
  useEffect(() => {
    const el = windowRef.current
    if (!el) return
    if (wasMinimized.current && !minimized) {
      el.style.display = 'flex'
      if (isMobile) {
        // mobile windows are positioned by CSS — only fade/scale back in
        gsap.fromTo(
          el,
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.26, ease: 'power3.out' },
        )
      } else {
        gsap.fromTo(
          el,
          { scale: 0.94, opacity: 0, x: pos.x, y: pos.y + 32 },
          { scale: 1, opacity: 1, x: pos.x, y: pos.y, duration: 0.28, ease: 'power3.out' },
        )
      }
    }
    wasMinimized.current = minimized
  }, [minimized, pos.x, pos.y, isMobile])

  useEffect(() => {
    const handleMove = (e) => {
      if (!dragState.current) return
      const dx = e.clientX - dragState.current.startX
      const dy = e.clientY - dragState.current.startY
      const nx = Math.max(0, dragState.current.originX + dx)
      const ny = Math.max(0, dragState.current.originY + dy)
      setPos({ x: nx, y: ny })
      const el = windowRef.current
      if (el) gsap.set(el, { x: nx, y: ny })
    }
    const handleUp = () => {
      dragState.current = null
    }
    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [])

  const startDrag = (e) => {
    if (isMobileViewport()) return
    if (e.button !== undefined && e.button !== 0) return
    if (maximized) return
    focusWindow(id)
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    }
  }

  const handleToggleMaximize = () => {
    // windows are already full-screen on mobile; the toggle is a no-op there
    if (isMobile) return
    const el = windowRef.current
    if (!el) {
      setMaximized((m) => !m)
      return
    }

    if (!maximized) {
      const rect = el.getBoundingClientRect()
      savedSize.current = { width: rect.width, height: rect.height }
      const topOffset = activeOs === 'linux' ? 30 : 32
      const leftOffset = activeOs === 'linux' ? 60 : 0
      setMaximized(true)
      gsap.to(el, {
        x: leftOffset,
        y: topOffset,
        width: window.innerWidth - leftOffset,
        height: window.innerHeight - topOffset,
        maxHeight: window.innerHeight - topOffset,
        borderRadius: activeOs === 'linux' ? 0 : 8,
        duration: 0.34,
        ease: 'power3.inOut',
      })
    } else {
      setMaximized(false)
      const targetW = savedSize.current?.width || 720
      const targetH = savedSize.current?.height || 480
      gsap.to(el, {
        x: pos.x,
        y: pos.y,
        width: targetW,
        height: targetH,
        borderRadius: 12,
        duration: 0.32,
        ease: 'power3.inOut',
        onComplete: () => {
          gsap.set(el, { clearProps: 'width,height,maxHeight,borderRadius' })
        },
      })
    }
  }

  const handleMinimize = () => {
    const el = windowRef.current
    if (!el) {
      minimizeWindow(id)
      return
    }

    gsap.to(el, {
      scale: 0.94,
      y: pos.y + 36,
      opacity: 0,
      duration: 0.24,
      ease: 'power2.inOut',
      onComplete: () => {
        el.style.display = 'none'
        gsap.set(el, { scale: 1, opacity: 1, y: pos.y })
        minimizeWindow(id)
      },
    })
  }

  const handleClose = () => {
    const el = windowRef.current
    if (el) {
      gsap.to(el, {
        scale: 0.94,
        y: pos.y + 32,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.inOut',
        onComplete: () => closeWindow(id),
      })
    } else {
      closeWindow(id)
    }
  }

  const controls =
    activeOs === 'linux' ? (
      <div className="os-window__controls os-window__controls--linux">
        <button
          type="button"
          aria-label="Minimize"
          className="ub-btn ub-btn--min"
          onClick={handleMinimize}
        >
          –
        </button>
        <button
          type="button"
          aria-label="Maximize"
          className="ub-btn ub-btn--max"
          onClick={handleToggleMaximize}
        >
          □
        </button>
        <button
          type="button"
          aria-label="Close"
          className="ub-btn ub-btn--close"
          onClick={handleClose}
        >
          ×
        </button>
      </div>
    ) : (
      <div className="os-window__controls">
        <button
          type="button"
          aria-label="Close"
          className="os-dot os-dot--close"
          onClick={handleClose}
        />
        <button
          type="button"
          aria-label="Minimize"
          className="os-dot os-dot--min"
          onClick={handleMinimize}
        />
        <button
          type="button"
          aria-label="Maximize"
          className="os-dot os-dot--max"
          onClick={handleToggleMaximize}
        />
      </div>
    )

  return (
    <section
      ref={windowRef}
      data-win={id}
      className={`os-window ${maximized ? 'os-window--maximized' : ''} ${className}`}
      style={{ zIndex }}
      onPointerDown={() => focusWindow(id)}
    >
      <header className="os-window__bar" onPointerDown={startDrag}>
        {activeOs !== 'linux' && controls}

        <div className="os-window__title">
          {icon && <img src={icon} alt="" />}
          <span>{title}</span>
        </div>

        <div className="os-window__spacer" />

        {activeOs === 'linux' && controls}
      </header>

      <div className="os-window__body">{children}</div>
    </section>
  )
}

export default Window