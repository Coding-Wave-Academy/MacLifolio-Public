import { photosLinks } from '#constants'
import { useContent } from '#store/contentContext'
import Window from '#components/Window'

const Photos = () => {
  const { content } = useContent()
  const gallery = content.gallery || []

  return (
    <Window
      id="photos"
      title="Gallery"
      icon="/images/photos.png"
      initialPosition={{ x: 200, y: 120 }}
    >
      <div className="photos">
        <aside className="photos__sidebar">
          <h2>Library</h2>
          <ul>
            {photosLinks.map((link) => (
              <li key={link.id}>
                <img src={link.icon} alt="" />
                <span>{link.title}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className="photos__gallery">
          <ul>
            {gallery.map((item) => (
              <li key={item.id}>
                <img src={item.img} alt="" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Window>
  )
}

export default Photos