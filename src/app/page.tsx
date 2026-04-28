import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { formatDistanceToNow } from 'date-fns'

export const revalidate = 0

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams
  const query = params?.q || ''
  const page = parseInt(params?.page || '1')
  const limit = 6
  const offset = (page - 1) * limit

  let supabaseQuery = supabase
    .from('posts')
    .select('*, users!posts_author_id_fkey(name, email)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (query) {
    supabaseQuery = supabaseQuery.ilike('title', `%${query}%`)
  }

  const { data: posts, count, error } = await supabaseQuery
  
  const totalPages = count ? Math.ceil(count / limit) : 1

  return (
    <div className="container" style={{ marginTop: '3rem', marginBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Latest Posts</h1>
        
        <form className="flex items-center gap-2">
          <input 
            type="text" 
            name="q" 
            defaultValue={query}
            placeholder="Search posts..." 
            className="input-field" 
            style={{ width: 'auto', marginBottom: 0 }}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1rem' }}>Search</button>
        </form>
      </div>

      {error && <div className="card" style={{ borderColor: '#ef4444' }}><p className="text-center" style={{ color: '#ef4444' }}>Error loading posts</p></div>}
      
      {!posts?.length && !error ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <h3 className="text-muted">No posts found</h3>
          <p className="text-muted text-sm mt-4">Be the first to create one!</p>
        </div>
      ) : (
        <div className="post-grid">
          {posts?.map((post) => (
            <Link href={`/posts/${post.id}`} key={post.id} className="card" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {post.image_url ? (
                <img src={post.image_url} alt={post.title} className="post-card-img" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }} />
              ) : (
                <div className="post-card-img flex items-center justify-center text-muted" style={{ marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}>
                  No Image
                </div>
              )}
              
              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{post.title}</h3>
                
                <div className="flex justify-between items-center text-sm text-muted mb-4">
                  <span>By {(post.users as any)?.name || 'Unknown'}</span>
                  <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                </div>
                
                {post.summary && (
                  <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', borderLeft: '3px solid var(--primary)' }}>
                    <p className="text-sm"><strong>AI Summary:</strong> {post.summary}</p>
                  </div>
                )}
                
                <p className="text-muted" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                  {post.body}
                </p>
                
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--primary)' }}>Read more →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-4 mt-8">
          {page > 1 ? (
            <Link href={`/?page=${page - 1}${query ? `&q=${query}` : ''}`} className="btn btn-secondary">
              Previous
            </Link>
          ) : (
            <button disabled className="btn btn-secondary">Previous</button>
          )}
          
          <span className="flex items-center text-muted">
            Page {page} of {totalPages}
          </span>
          
          {page < totalPages ? (
            <Link href={`/?page=${page + 1}${query ? `&q=${query}` : ''}`} className="btn btn-secondary">
              Next
            </Link>
          ) : (
            <button disabled className="btn btn-secondary">Next</button>
          )}
        </div>
      )}
    </div>
  )
}
