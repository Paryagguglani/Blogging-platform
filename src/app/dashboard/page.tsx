import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { deletePost, deleteComment } from './actions'

export const revalidate = 0

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get current user
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Verify role is Admin
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || userData.role !== 'Admin') {
    redirect('/')
  }

  // Fetch all posts with counts
  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, created_at, users!posts_author_id_fkey(name)')
    .order('created_at', { ascending: false })
    .limit(10)

  // Fetch recent comments
  const { data: comments } = await supabase
    .from('comments')
    .select('id, comment_text, created_at, post_id, users!comments_user_id_fkey(name), posts!comments_post_id_fkey(title)')
    .order('created_at', { ascending: false })
    .limit(10)

  // Fetch users
  const { data: users } = await supabase
    .from('users')
    .select('id, name, email, role, created_at')
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="flex justify-between items-center mb-8">
        <h1>Admin Dashboard</h1>
        <span className="badge" style={{ backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '0.5rem 1rem', fontSize: '1rem' }}>
          Administrator Access
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {/* Posts Management */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Recent Posts</h2>
            <Link href="/posts/new" className="btn btn-primary btn-sm" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>Add New</Link>
          </div>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Title</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Author</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Date</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts?.map(post => (
                  <tr key={post.id} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.5)' }}>
                    <td style={{ padding: '1rem 0' }}>
                      <Link href={`/posts/${post.id}`}>{post.title}</Link>
                    </td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{(post.users as any)?.name || 'Unknown'}</td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</td>
                    <td style={{ padding: '1rem 0', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <Link href={`/posts/${post.id}/edit`} className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Edit</Link>
                      <form action={deletePost}>
                        <input type="hidden" name="id" value={post.id} />
                        <button type="submit" className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Delete</button>
                      </form>
                    </td>
                  </tr>
                ))}
                {posts?.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>No posts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Comments Monitoring */}
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Recent Comments</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {comments?.map(comment => (
              <div key={comment.id} style={{ padding: '1rem', background: 'rgba(15, 23, 42, 0.4)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span style={{ fontWeight: 500 }}>{(comment.users as any)?.name || 'Unknown'}</span>
                    <span className="text-muted text-sm mx-2">on</span>
                    <Link href={`/posts/${comment.post_id}#comments`} style={{ fontSize: '0.875rem' }}>
                      {(comment.posts as any)?.title || 'Post'}
                    </Link>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="text-muted text-xs">{formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</span>
                    <form action={deleteComment}>
                      <input type="hidden" name="id" value={comment.id} />
                      <button type="submit" style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.75rem', textDecoration: 'underline' }}>Delete</button>
                    </form>
                  </div>
                </div>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{comment.comment_text}</p>
              </div>
            ))}
            {comments?.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No comments found.</div>
            )}
          </div>
        </div>

        {/* Users Management */}
        <div className="card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Users</h2>
          
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Name</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Email</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Role</th>
                  <th style={{ padding: '1rem 0', fontWeight: 500 }}>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users?.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.5)' }}>
                    <td style={{ padding: '1rem 0' }}>{u.name}</td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span className="badge" style={{ 
                        backgroundColor: u.role === 'Admin' ? 'rgba(239, 68, 68, 0.1)' : u.role === 'Author' ? 'rgba(99, 102, 241, 0.1)' : 'rgba(148, 163, 184, 0.1)',
                        color: u.role === 'Admin' ? '#ef4444' : u.role === 'Author' ? 'var(--primary)' : 'var(--text-muted)'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0', color: 'var(--text-muted)' }}>{formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
