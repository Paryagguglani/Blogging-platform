import { createClient } from '@/utils/supabase/server'
import { formatDistanceToNow } from 'date-fns'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { addComment } from './actions'

export const revalidate = 0

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params

  // Fetch post with author
  const { data: post, error } = await supabase
    .from('posts')
    .select('*, users!posts_author_id_fkey(name, email)')
    .eq('id', id)
    .single()

  if (error || !post) {
    notFound()
  }

  // Fetch comments
  const { data: comments } = await supabase
    .from('comments')
    .select('*, users!comments_user_id_fkey(name, role)')
    .eq('post_id', id)
    .order('created_at', { ascending: true })

  // Check auth and role
  const { data: { user } } = await supabase.auth.getUser()
  let userRole = 'Viewer'
  let isAuthorOrAdmin = false

  if (user) {
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()
      
    if (userData) {
      userRole = userData.role
      isAuthorOrAdmin = userRole === 'Admin' || (userRole === 'Author' && post.author_id === user.id)
    }
  }

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '3rem', marginBottom: '4rem' }}>
      <Link href="/" className="text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        ← Back to posts
      </Link>

      <article className="card" style={{ padding: '0', overflow: 'hidden', marginBottom: '3rem' }}>
        {post.image_url && (
          <img src={post.image_url} alt={post.title} style={{ width: '100%', height: 'auto', maxHeight: '400px', objectFit: 'cover' }} />
        )}
        
        <div style={{ padding: '2rem' }}>
          <div className="flex justify-between items-start mb-6">
            <h1 style={{ fontSize: '2.5rem', marginBottom: 0 }}>{post.title}</h1>
            {isAuthorOrAdmin && (
              <Link href={`/posts/${post.id}/edit`} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>
                Edit Post
              </Link>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-muted mb-8 pb-8" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <div className="flex items-center gap-2">
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                {((post.users as any)?.name?.charAt(0) || 'U').toUpperCase()}
              </div>
              <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{(post.users as any)?.name || 'Unknown'}</span>
            </div>
            <span>•</span>
            <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
          </div>

          {post.summary && (
            <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '1.5rem', borderRadius: '0.5rem', marginBottom: '2rem', borderLeft: '4px solid var(--primary)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.25rem' }}>✨</span> AI Summary
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>{post.summary}</p>
            </div>
          )}

          <div style={{ fontSize: '1.1rem', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
            {post.body}
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <div id="comments">
        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Comments ({comments?.length || 0})</h3>
        
        {user ? (
          <form action={addComment} className="card" style={{ marginBottom: '2rem', background: 'rgba(15, 23, 42, 0.4)' }}>
            <input type="hidden" name="post_id" value={post.id} />
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <textarea 
                name="comment_text" 
                required 
                className="input-field" 
                placeholder="Write a comment..."
                style={{ minHeight: '100px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">Post Comment</button>
            </div>
          </form>
        ) : (
          <div className="card" style={{ marginBottom: '2rem', textAlign: 'center', padding: '2rem' }}>
            <p className="text-muted mb-4">Please log in to leave a comment.</p>
            <Link href="/login" className="btn btn-secondary">Log In</Link>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {comments?.map((comment) => (
            <div key={comment.id} className="card" style={{ padding: '1.5rem' }}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{(comment.users as any)?.name || 'Unknown'}</span>
                  {(comment.users as any)?.role === 'Author' && <span className="badge">Author</span>}
                  {(comment.users as any)?.role === 'Admin' && <span className="badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>Admin</span>}
                  {post.author_id === comment.user_id && <span className="badge" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#22c55e' }}>Post Author</span>}
                </div>
                <span className="text-xs text-muted">
                  {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                </span>
              </div>
              <p style={{ whiteSpace: 'pre-wrap', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                {comment.comment_text}
              </p>
            </div>
          ))}
          
          {comments?.length === 0 && (
            <p className="text-muted text-center py-8">No comments yet. Be the first to comment!</p>
          )}
        </div>
      </div>
    </div>
  )
}
