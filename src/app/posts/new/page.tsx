import { createPost } from './actions'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export default async function NewPostPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!userData || (userData.role !== 'Author' && userData.role !== 'Admin')) {
    redirect('/') // Viewers can't create posts
  }

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '3rem', marginBottom: '4rem' }}>
      <h1 style={{ marginBottom: '2rem' }}>Create New Post</h1>
      
      <div className="card">
        <form action={createPost}>
          <div className="input-group">
            <label htmlFor="title" className="input-label">Title</label>
            <input 
              id="title" 
              name="title" 
              type="text" 
              required 
              className="input-field" 
              placeholder="Post Title" 
            />
          </div>

          <div className="input-group">
            <label htmlFor="image_url" className="input-label">Featured Image URL (optional)</label>
            <input 
              id="image_url" 
              name="image_url" 
              type="url" 
              className="input-field" 
              placeholder="https://example.com/image.jpg" 
            />
          </div>
          
          <div className="input-group">
            <label htmlFor="body" className="input-label">Content</label>
            <textarea 
              id="body" 
              name="body" 
              required 
              className="input-field" 
              placeholder="Write your post content here..."
              style={{ minHeight: '300px' }}
            />
          </div>
          
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '1.25rem' }}>✨</span>
            <p className="text-sm">
              <strong>AI Magic:</strong> An AI-generated summary will be automatically created when you publish this post.
            </p>
          </div>
          
          <div className="flex justify-between items-center mt-8 pt-4" style={{ borderTop: '1px solid var(--border-color)' }}>
            <a href="/" className="btn btn-secondary">Cancel</a>
            <button type="submit" className="btn btn-primary">Publish Post</button>
          </div>
        </form>
      </div>
    </div>
  )
}
