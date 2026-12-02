import { useContent } from '#store/contentContext'
import Window from '#components/Window'

const Resume = () => {
  const { content } = useContent()
  const resumeUrl = content.profile?.resumeUrl || '/files/resume.pdf'

  return (
    <Window
      id="resume"
      title="Resume.pdf"
      icon="/images/pdf.png"
      initialPosition={{ x: 260, y: 90 }}
      className="os-window--resume"
    >
      <div className="resume">
        <object data={resumeUrl} type="application/pdf" className="resume__viewer">
          <div className="resume__fallback">
            <img src="/images/pdf.png" alt="" />
            <p>Your browser can&apos;t display PDFs inline.</p>
            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
              Download / open resume
            </a>
          </div>
        </object>
      </div>
    </Window>
  )
}

export default Resume