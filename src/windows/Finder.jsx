import { useState, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { locations } from '#constants'
import { useOs } from '#store/osContext'
import { useContent } from '#store/contentContext'
import Window from '#components/Window'
import { useWindows } from '#store/windowContext'

const Finder = () => {
  const { os } = useOs()
  const { openWindow, getWindow } = useWindows()
  const { content } = useContent()
  const [selectedLocation, setSelectedLocation] = useState('work')
  const contentRef = useRef(null)

  const winData = getWindow('finder')?.data
  const activeLocation = winData?.location || selectedLocation
  const currentFolder = winData?.folder || null

  const folders = Object.values(locations)
  const current = currentFolder || locations[activeLocation]
  const items =
    !currentFolder && activeLocation === 'work' && content.projects?.length
      ? content.projects
      : current?.children || []

  useEffect(() => {
    if (!contentRef.current) return
    const nodes = contentRef.current.querySelectorAll('.finder__item')
    gsap.fromTo(
      nodes,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.25, stagger: 0.03, ease: 'power2.out' },
    )
  }, [activeLocation, currentFolder])

  const handleOpenFile = (file) => {
    if (file.kind === 'folder') {
      openWindow('finder', { folder: file })
      return
    }
    if (file.fileType === 'txt') {
      openWindow('txtfile', { file })
    } else if (file.fileType === 'img') {
      openWindow('imgfile', { file })
    } else if (file.fileType === 'url' && file.href) {
      window.open(file.href, '_blank', 'noopener,noreferrer')
    } else if (file.fileType === 'pdf') {
      openWindow('resume')
    } else if (file.fileType === 'fig' && file.href) {
      window.open(file.href, '_blank', 'noopener,noreferrer')
    }
  }

  const windowTitle =
    os === 'linux'
      ? `kandi / ${currentFolder ? currentFolder.name : current?.name?.toLowerCase() || 'home'}`
      : 'Portfolio'

  return (
    <Window
      id="finder"
      title={windowTitle}
      icon={os === 'linux' ? '/images/finder.png' : '/icons/file.svg'}
      initialPosition={{ x: 140, y: 80 }}
    >
      <div className={`finder ${os === 'linux' ? 'finder--linux' : ''}`}>
        <aside className="finder__sidebar">
          <h3>{os === 'linux' ? 'Home' : 'Favorites'}</h3>
          <ul>
            {folders.map((loc) => (
              <li
                key={loc.id}
                className={!currentFolder && activeLocation === loc.type ? 'active' : 'not-active'}
                onClick={() => {
                  openWindow('finder', { folder: null, location: loc.type })
                  setSelectedLocation(loc.type)
                }}
              >
                <img src={loc.icon} alt="" />
                <span>{loc.name}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="finder__main">
          {currentFolder && (
            <div className="finder__header">
              <button
                type="button"
                className="finder__back"
                onClick={() => openWindow('finder', { folder: null })}
              >
                ← Back
              </button>
              <span className="finder__crumb">{currentFolder.name}</span>
            </div>
          )}

          {os === 'linux' ? (
            <div ref={contentRef} className="nautilus-list">
              <div className="nautilus-list__head">
                <span>Name</span>
                <span>Type</span>
                <span>Open</span>
              </div>
              {items.map((item) => (
                <button
                  type="button"
                  key={`${item.id}-${item.name}`}
                  className="nautilus-list__row finder__item"
                  onClick={() => handleOpenFile(item)}
                >
                  <span className="nautilus-list__name">
                    <img src={item.icon} alt="" />
                    <span>{item.name}</span>
                  </span>
                  <span className="nautilus-list__type">
                    {item.kind === 'folder' ? 'Folder' : (item.fileType || 'File').toUpperCase()}
                  </span>
                  <span className="nautilus-list__badge">Open →</span>
                </button>
              ))}
              <div className="nautilus-list__foot">{items.length} items</div>
            </div>
          ) : (
            <div ref={contentRef} className="finder__content">
              {items.map((item) => (
                <button
                  type="button"
                  key={`${item.id}-${item.name}`}
                  className="finder__item"
                  onClick={() => handleOpenFile(item)}
                >
                  <img src={item.icon} alt="" className="finder__icon" />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Window>
  )
}

export default Finder