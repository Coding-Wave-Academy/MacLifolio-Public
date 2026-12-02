import { useContent } from '#store/contentContext'
import Window from '#components/Window'

const Contact = () => {
  const { content } = useContent()
  const socials = content.socials || []

  return (
    <Window
      id="contact"
      title="Contact"
      icon="/images/contact.png"
      initialPosition={{ x: 220, y: 130 }}
    >
      <div className="contact">
        <h3>Let's connect</h3>
        <p className="contact__lead">
          Open to freelance work, collaborations and new opportunities.
        </p>
        <ul>
          {socials.map((social) => (
            <li key={social.id} style={{ backgroundColor: social.bg }}>
              <a href={social.link} target="_blank" rel="noopener noreferrer">
                <img src={social.icon} alt="" />
                <p>{social.text}</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Window>
  )
}

export default Contact