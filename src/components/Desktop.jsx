import Navbar from '#components/Navbar'
import Welcome from '#components/Welcome'
import Dock from '#components/Dock'
import DesktopIcons from '#components/DesktopIcons'
import UbuntuTopBar from '#components/UbuntuTopBar'
import UbuntuDock from '#components/UbuntuDock'
import Finder from '#windows/Finder'
import Safari from '#windows/Safari'
import Photos from '#windows/Photos'
import Terminal from '#windows/Terminal'
import Contact from '#windows/Contact'
import Resume from '#windows/Resume'
import TxtFile from '#windows/TxtFile'
import ImgFile from '#windows/ImgFile'
import { useWindows } from '#store/windowContext'

const WINDOW_COMPONENTS = {
  finder: Finder,
  safari: Safari,
  photos: Photos,
  terminal: Terminal,
  contact: Contact,
  resume: Resume,
  txtfile: TxtFile,
  imgfile: ImgFile,
}

const Desktop = () => {
  const { order, isOpen } = useWindows()

  return (
    <main className="desktop">
      {/* OS chrome */}
      <Navbar />
      <UbuntuTopBar />

      {/* wallpaper / greeting */}
      <Welcome />

      {/* desktop icons + docks */}
      <DesktopIcons />
      <Dock />
      <UbuntuDock />

      {/* open windows, rendered in stacking order */}
      {order.map((id) => {
        if (!isOpen(id)) return null
        const Component = WINDOW_COMPONENTS[id]
        if (!Component) return null
        return <Component key={id} />
      })}
    </main>
  )
}

export default Desktop