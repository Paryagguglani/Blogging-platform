import { signup } from '../login/actions'
import Link from 'next/link'

export default function SignupPage() {
  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '4rem' }}>
      <div className="card">
        <h1 className="text-center" style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>Create an Account</h1>
        
        <form>
          <div className="input-group">
            <label htmlFor="name" className="input-label">Full Name</label>
            <input id="name" name="name" type="text" required className="input-field" placeholder="John Doe" />
          </div>

          <div className="input-group">
            <label htmlFor="email" className="input-label">Email</label>
            <input id="email" name="email" type="email" required className="input-field" placeholder="you@example.com" />
          </div>
          
          <div className="input-group">
            <label htmlFor="password" className="input-label">Password</label>
            <input id="password" name="password" type="password" required className="input-field" placeholder="••••••••" />
          </div>

          <div className="input-group">
            <label htmlFor="role" className="input-label">Role</label>
            <select id="role" name="role" className="input-field" defaultValue="Viewer">
              <option value="Viewer">Viewer (Can read & comment)</option>
              <option value="Author">Author (Can create & edit posts)</option>
            </select>
          </div>
          
          <button formAction={signup} className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Sign up
          </button>
        </form>
        
        <div className="text-center mt-4">
          <p className="text-muted text-sm">
            Already have an account? <Link href="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
