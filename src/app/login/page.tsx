import { login, signup } from './actions'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '4rem' }}>
      <div className="card">
        <h1 className="text-center" style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>Log In</h1>
        
        <form>
          <div className="input-group">
            <label htmlFor="email" className="input-label">Email</label>
            <input id="email" name="email" type="email" required className="input-field" placeholder="you@example.com" />
          </div>
          
          <div className="input-group">
            <label htmlFor="password" className="input-label">Password</label>
            <input id="password" name="password" type="password" required className="input-field" placeholder="••••••••" />
          </div>
          
          <button formAction={login} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Log in
          </button>
        </form>
        
        <div className="text-center mt-4">
          <p className="text-muted text-sm">
            Don't have an account? <Link href="/signup">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
