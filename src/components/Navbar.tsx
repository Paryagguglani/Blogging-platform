import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { LogOut } from 'lucide-react'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  let role = 'Viewer'
  if (user) {
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()
      
    if (userData) {
      role = userData.role
    }
  }

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link href="/" className="font-bold text-xl" style={{color: 'var(--text-main)'}}>
          Next<span style={{color: 'var(--primary)'}}>Blog</span>
        </Link>
        
        <div className="nav-links">
          <Link href="/">Home</Link>
          
          {user ? (
            <>
              {(role === 'Author' || role === 'Admin') && (
                <Link href="/posts/new" className="btn btn-primary" style={{padding: '0.4rem 1rem', fontSize: '0.875rem'}}>
                  Write Post
                </Link>
              )}
              {role === 'Admin' && (
                <Link href="/dashboard" className="badge" style={{textDecoration: 'none'}}>
                  Admin
                </Link>
              )}
              <form action="/auth/signout" method="post">
                <button type="submit" className="btn btn-secondary" style={{padding: '0.4rem 1rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                  <LogOut size={16} />
                  Sign Out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-secondary" style={{padding: '0.4rem 1rem', fontSize: '0.875rem'}}>
                Log In
              </Link>
              <Link href="/signup" className="btn btn-primary" style={{padding: '0.4rem 1rem', fontSize: '0.875rem'}}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
