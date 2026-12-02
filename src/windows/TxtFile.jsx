import Window from '#components/Window'
import { useWindows } from '#store/windowContext'

const TxtFile = () => {
  const { getWindow } = useWindows()
  const file = getWindow('txtfile')?.data?.file

  return (
    <Window
      id="txtfile"
      title={file?.name || 'Document.txt'}
      icon={file?.icon || '/images/txt.png'}
      initialPosition={{ x: 300, y: 110 }}
      className="os-window--txt"
    >
      <div className="txtfile">
        {file?.subtitle && <h3 className="txtfile__subtitle">{file.subtitle}</h3>}
        {file?.image && <img src={file.image} alt="" className="txtfile__banner" />}
        <div className="txtfile__text">
          {(file?.description || ['No content available.']).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>
    </Window>
  )
}

export default TxtFile