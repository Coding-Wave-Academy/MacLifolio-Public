import Window from '#components/Window'
import { useWindows } from '#store/windowContext'

const ImgFile = () => {
  const { getWindow } = useWindows()
  const file = getWindow('imgfile')?.data?.file

  return (
    <Window
      id="imgfile"
      title={file?.name || 'Image.png'}
      icon="/images/image.png"
      initialPosition={{ x: 280, y: 100 }}
      className="os-window--img"
    >
      <div className="imgfile">
        {file?.imageUrl ? (
          <img src={file.imageUrl} alt={file?.name || 'preview'} className="imgfile__preview" />
        ) : (
          <p className="imgfile__empty">No image to preview.</p>
        )}
      </div>
    </Window>
  )
}

export default ImgFile