import { editPost } from './actions'
import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Get post to edit
  const { data: post, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !post) {
    notFound()
  }

  // Verify role
  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || (userData.role !== 'Admin' && (userData.role !== 'Author' || post.author_id !== user.id))) {
    redirect(`/posts/${id}`) // Unauthorized
  }

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '3rem', marginBottom: '4rem' }}>
      <div className="flex justify-between items-center mb-8">
        <h1>Edit Post</h1>
        <Link href={`/posts/${id}`} className="text-muted">← Back to post</Link>
      </div>
      
      <div className="card">
        <form action={editPost}>
          <input type="hidden" name="id" value={post.id} />
          
          <div className="input-group">
            <label htmlFor="title" className="input-label">Title</label>
            <input 
              id="title" 
              name="title" 
              type="text" 
              required 
              defaultValue={post.title}
              className="input-field" 
            />
          </div>

          <div className="input-group">
            <label htmlFor="image_url" className="input-label">Featured Image URL (optional)</label>
            <input 
              id="image_url" 
              name="image_url" 
              type="url" 
              defaultValue={post.image_url || ''}
              className="input-field" 
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="body" className="input-label">Content</label>
            <textarea 
              id="body" 
              name="body" 
              required 
              defaultValue={post.body}
              className="input-field" 
              style={{ minHeight: '300px' }}
            />
          </div>
          
          <div style={{ background: 'rgba(239, 68, 68, 0.05)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', borderLeft: '3px solid #ef4444' }}>
            <p className="text-sm">
              <strong>Note:</strong> Editing the post will <strong>not</strong> regenerate the AI summary. The original summary will be kept to save API costs.
            </p>
          </div>
          
          <div className="flex justify-between items-center mt-8 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
            <Link href={`/posts/${id}`} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  )
}
