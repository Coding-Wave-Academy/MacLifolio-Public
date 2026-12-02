import { useContent } from '#store/contentContext'
import Window from '#components/Window'

const Safari = () => {
  const { content } = useContent()
  const blogPosts = content.blogPosts || []

  return (
    <Window
      id="safari"
      title="Articles"
      icon="/images/safari.png"
      initialPosition={{ x: 180, y: 70 }}
      className="os-window--wide"
    >
      <div className="safari">
        <div className="safari__toolbar">
          <div className="safari__search">
            <img src="/icons/search.svg" alt="" />
            <span>Reading list</span>
          </div>
        </div>

        <div className="safari__blog">
          <h2>Latest Articles</h2>
          {blogPosts.map((post) => (
            <a
              key={post.id}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className="safari__post"
            >
              <img src={post.image} alt="" className="safari__post-img" />
              <div className="safari__post-content">
                <p>{post.date}</p>
                <h3>{post.title}</h3>
                <span>Read article →</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </Window>
  )
}

export default Safari