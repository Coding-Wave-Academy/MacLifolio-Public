import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { useOs } from '#store/osContext'

const SunIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="13"
    height="13"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
)

const MoonIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="13"
    height="13"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

/**
 * Icon-only OS / theme pill toggle (no text).
 * Sun = macOS (light), Moon = Ubuntu Linux (dark).
 * Completes the GSAP knob slide animation BEFORE switching the OS/page.
 */
const ThemeToggle = () => {
  const { os, toggle } = useOs()
  const trackRef = useRef(null)
  const knobRef = useRef(null)
  const isAnimating = useRef(false)
  const isLinux = os === 'linux'

  // Keep knob position & colors synced with current OS on mount / OS change
  useEffect(() => {
    if (!knobRef.current || !trackRef.current) return
    gsap.set([trackRef.current, knobRef.current], { clearProps: 'backgroundColor,color' })
    gsap.set(knobRef.current, { x: isLinux ? 22 : 0, scale: 1 })
    isAnimating.current = false
  }, [isLinux])

  const handleClick = () => {
    if (isAnimating.current) return
    const knob = knobRef.current
    const track = trackRef.current
    if (!knob || !track) {
      toggle()
      return
    }

    isAnimating.current = true
    const targetX = isLinux ? 0 : 22
    const targetTrackBg = isLinux ? 'rgba(255, 255, 255, 0.72)' : '#e95420'
    const targetKnobBg = isLinux ? '#ffffff' : '#1a121b'
    const targetKnobColor = isLinux ? '#1d1d1f' : '#ffffff'

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimating.current = false
        toggle()
      },
    })

    tl.to(
      knob,
      {
        x: targetX,
        scale: 1.08,
        backgroundColor: targetKnobBg,
        color: targetKnobColor,
        duration: 0.34,
        ease: 'power2.inOut',
      },
      0,
    )
      .to(
        track,
        {
          backgroundColor: targetTrackBg,
          duration: 0.34,
          ease: 'power2.inOut',
        },
        0,
      )
      .to(knob, {
        scale: 1,
        duration: 0.14,
        ease: 'back.out(2)',
      })
  }

  return (
    <button
      ref={trackRef}
      type="button"
      className={`theme-toggle ${isLinux ? 'theme-toggle--linux' : ''}`}
      onClick={handleClick}
      aria-label={isLinux ? 'Switch to macOS (light theme)' : 'Switch to Linux (dark theme)'}
      title={isLinux ? 'Switch to macOS' : 'Switch to Ubuntu Linux'}
    >
      <span className="theme-toggle__slot theme-toggle__slot--sun" aria-hidden="true">
        <SunIcon />
      </span>
      <span className="theme-toggle__slot theme-toggle__slot--moon" aria-hidden="true">
        <MoonIcon />
      </span>
      <span ref={knobRef} className="theme-toggle__knob" aria-hidden="true">
        {isLinux ? <MoonIcon /> : <SunIcon />}
      </span>
    </button>
  )
}

export default ThemeToggle