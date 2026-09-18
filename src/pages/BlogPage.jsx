import { usePosts } from '../content.js'
import { Letters, PostCard, useTitle } from '../shared.jsx'

export default function BlogPage() {
  useTitle('Blog')
  const posts = usePosts()

  return (
    <main className="page container">
      <h1 className="page-title">
        <Letters text="Blog" />
      </h1>
      <p className="page-intro">Textos sobre desenvolvimento, design e os bastidores dos meus projetos.</p>

      <div className="blog-grid page-grid">
        {posts
          ? posts.map((post) => <PostCard key={post.slug} post={post} />)
          : [0, 1, 2].map((i) => <div key={i} className="post-card is-loading" />)}
      </div>

      {posts?.length === 0 && <p className="empty">Nenhum post publicado ainda.</p>}
    </main>
  )
}
