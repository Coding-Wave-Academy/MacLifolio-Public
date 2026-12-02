import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { locations } from '#constants'
import { useOs } from '#store/osContext'
import { useWindows } from '#store/windowContext'

const DESKTOP_ICONS = [
  { key: 'work', location: 'work', label: 'Work', linuxLabel: 'projects', icon: '/images/folder.png' },
  { key: 'about', location: 'about', label: 'About me', linuxLabel: 'lab-notes', icon: '/icons/info.svg' },
  { key: 'resume', location: 'resume', label: 'Resume', linuxLabel: 'cv.pdf', icon: '/icons/file.svg' },
  { key: 'trash', location: 'trash', label: 'Trash', linuxLabel: 'Trash', icon: '/icons/trash.svg' },
]

const DesktopIcons = () => {
  const { os } = useOs()
  const { openWindow } = useWindows()
  const listRef = useRef(null)

  useGSAP(
    () => {
      if (!listRef.current) return
      const items = listRef.current.querySelectorAll('.desktop-icon')
      gsap.fromTo(
        items,
        { scale: 0.82, y: 12, opacity: 0 },
        { scale: 1, y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'back.out(1.4)' },
      )
    },
    { dependencies: [os], scope: listRef },
  )

  const handleOpen = (icon) => {
    if (icon.key === 'resume') {
      openWindow('resume')
      return
    }
    openWindow('finder', { folder: null, location: icon.location })
  }

  return (
    <ul id="home" ref={listRef} className="desktop-icons">
      {DESKTOP_ICONS.map((icon) => {
        const exists = locations[icon.location]
        if (!exists) return null
        return (
          <li key={icon.key}>
            <button
              type="button"
              className="desktop-icon group"
              onClick={() => handleOpen(icon)}
            >
              <img src={icon.icon} alt="" width={56} height={56} />
              <p>{os === 'linux' ? icon.linuxLabel : icon.label}</p>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export default DesktopIcons