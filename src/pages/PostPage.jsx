import { Link, useParams } from 'react-router-dom'
import { usePosts } from '../content.js'
import { BackLink, RichText, useTitle } from '../shared.jsx'
import NotFound from './NotFound.jsx'

export default function PostPage() {
  const { slug } = useParams()
  const posts = usePosts()
  const index = posts ? posts.findIndex((p) => p.slug === slug) : -1
  const post = posts?.[index]
  useTitle(post?.title)

  if (!posts) return <main className="page container" />
  if (!post) return <NotFound />
  const next = posts[(index + 1) % posts.length]

  return (
    <main className="page container detail">
      <BackLink to="/blog">Blog</BackLink>

      <time className="detail-date">{post.date}</time>
      <h1 className="detail-title">{post.title}</h1>
      <p className="detail-summary">{post.summary}</p>

      {post.image && (
        <div className="detail-cover">
          <img src={post.image} alt="" />
        </div>
      )}

      <RichText text={post.content} />

      {posts.length > 1 && (
        <Link to={`/blog/${next.slug}`} className="next-link">
          <span>Próximo post</span>
          {next.title} <span aria-hidden="true">→</span>
        </Link>
      )}
    </main>
  )
}
