import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'
import { useContent } from '#store/contentContext'

const Welcome = () => {
  const { os } = useOs()
  const { openWindow } = useWindows()
  const { content } = useContent()
  const profile = content.profile
  const [dismissedLinux, setDismissedLinux] = useState(false)
  const [dismissedMac, setDismissedMac] = useState(false)
  const containerRef = useRef(null)

  useGSAP(
    () => {
      if (!containerRef.current) return
      const items = containerRef.current.querySelectorAll('.welcome__animate')
      gsap.fromTo(
        items,
        { y: 18, scale: 0.96, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
        },
      )
    },
    { dependencies: [os], scope: containerRef },
  )

  if (os === 'linux') {
    if (dismissedLinux) return null

    return (
      <div id="welcome" ref={containerRef} className="welcome--linux">
        <section className="ubuntu-welcome-win welcome__animate" aria-label="Welcome to Kandi's PC">
          <header className="os-window__bar ubuntu-welcome-win__bar">
            <div className="os-window__spacer" />
            <div className="os-window__title">
              <span>welcome</span>
            </div>
            <div className="os-window__spacer" />
            <div className="os-window__controls os-window__controls--linux">
              <button
                type="button"
                aria-label="Minimize"
                className="ub-btn ub-btn--min"
                onClick={() => setDismissedLinux(true)}
              >
                –
              </button>
              <button type="button" aria-label="Maximize" className="ub-btn ub-btn--max">
                □
              </button>
              <button
                type="button"
                aria-label="Close"
                className="ub-btn ub-btn--close"
                onClick={() => setDismissedLinux(true)}
              >
                ×
              </button>
            </div>
          </header>

          <div className="ubuntu-welcome-win__body">
            <div className="ubuntu-welcome-win__left">
              <div className="ubuntu-bootlog">
                <p>
                  <span className="ubuntu-bootlog__ok">[ OK ]</span> Started design.service
                </p>
                <p>
                  <span className="ubuntu-bootlog__ok">[ OK ]</span> Started build.service
                </p>
                <p>
                  <span className="ubuntu-bootlog__wait">[ WAIT ]</span> Starting defend.service:
                  learning
                </p>
              </div>

              <h1 className="ubuntu-welcome-win__title">
                Welcome to
                <br />
                {profile.name}&apos;s PC.
              </h1>

              <p className="ubuntu-welcome-win__lead">{profile.bio}</p>

              <div className="ubuntu-welcome-win__actions">
                <button
                  type="button"
                  className="ubuntu-btn ubuntu-btn--primary"
                  onClick={() => openWindow('finder')}
                >
                  Open lab notes
                </button>
                <button
                  type="button"
                  className="ubuntu-btn ubuntu-btn--ghost"
                  onClick={() => openWindow('terminal')}
                >
                  About me
                </button>
              </div>
            </div>

            <aside className="ubuntu-status-card" aria-label="status.txt">
              <div className="ubuntu-status-card__head">status.txt</div>
              <div className="ubuntu-status-card__row">
                <span className="ubuntu-status-card__label">Building</span>
                <div className="ubuntu-status-card__val-row">
                  <strong>{profile.building}</strong>
                  <span className="ubuntu-badge">In progress</span>
                </div>
              </div>
              <div className="ubuntu-status-card__row">
                <span className="ubuntu-status-card__label">Learning</span>
                <strong>{profile.learning}</strong>
              </div>
              <div className="ubuntu-status-card__row">
                <span className="ubuntu-status-card__label">Up next</span>
                <strong>{profile.upNext}</strong>
              </div>
              <div className="ubuntu-status-card__row">
                <span className="ubuntu-status-card__label">Heading towards</span>
                <strong>{profile.headingTowards}</strong>
              </div>
            </aside>
          </div>

          <footer className="ubuntu-welcome-win__foot">
            <span>kandi@pc</span>
            <span>{profile.location}</span>
          </footer>
        </section>
      </div>
    )
  }

  if (dismissedMac) return null

  return (
    <div id="welcome" ref={containerRef} className="welcome--mac">
      <section className="mac-welcome-win welcome__animate" aria-label="Welcome to Kandi's PC">
        <header className="os-window__bar mac-welcome-win__bar">
          <div className="os-window__controls">
            <button
              type="button"
              aria-label="Close"
              className="os-dot os-dot--close"
              onClick={() => setDismissedMac(true)}
            />
            <button
              type="button"
              aria-label="Minimize"
              className="os-dot os-dot--min"
              onClick={() => setDismissedMac(true)}
            />
            <button type="button" aria-label="Maximize" className="os-dot os-dot--max" />
          </div>
          <div className="os-window__title">
            <span>Welcome</span>
          </div>
          <div className="os-window__spacer" />
          <span className="mac-welcome-win__loc">{profile.location}</span>
        </header>

        <div className="mac-welcome-win__body">
          <div className="mac-welcome-win__hero">
            <span className="mac-welcome-win__eyebrow">{profile.name.toUpperCase()}&apos;S PC</span>
            <h1 className="mac-welcome-win__title">
              Welcome to
              <br />
              {profile.name}&apos;s PC.
            </h1>
            <p className="mac-welcome-win__lead">{profile.bio}</p>
            <div className="mac-welcome-win__actions">
              <button
                type="button"
                className="mac-btn mac-btn--primary"
                onClick={() => openWindow('finder', { folder: null, location: 'work' })}
              >
                Open projects
              </button>
              <button
                type="button"
                className="mac-btn mac-btn--ghost"
                onClick={() => openWindow('finder', { folder: null, location: 'about' })}
              >
                About me
              </button>
            </div>
          </div>

          <div className="mac-welcome-win__cards">
            <button
              type="button"
              className="mac-welcome-card"
              onClick={() => openWindow('finder', { folder: null, location: 'work' })}
            >
              <img src="/images/finder.png" alt="" />
              <strong>Projects</strong>
              <span>Case studies &amp; builds</span>
            </button>
            <button
              type="button"
              className="mac-welcome-card"
              onClick={() => openWindow('photos')}
            >
              <img src="/images/photos.png" alt="" />
              <strong>Design</strong>
              <span>UI systems &amp; visuals</span>
            </button>
            <button
              type="button"
              className="mac-welcome-card"
              onClick={() => openWindow('safari')}
            >
              <img src="/images/safari.png" alt="" />
              <strong>Lab Notes</strong>
              <span>Write-ups &amp; guides</span>
            </button>
          </div>
        </div>

        <footer className="mac-welcome-win__foot">
          <span>● {profile.status}</span>
          <span>macOS Sequoia · Spatial Portfolio</span>
        </footer>
      </section>

      <div className="welcome__small-screen small-screen">
        <p>
          This portfolio is best experienced on a larger screen. Switch to a desktop for the full
          dual-OS experience.
        </p>
      </div>
    </div>
  )
}

export default Welcome