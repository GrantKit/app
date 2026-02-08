import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { supabase, signOut } from './lib/supabase'
import { DEV_MODE, isAllowedEmail } from './utils/auth'
import LoginPage from './pages/LoginPage'
import WaitlistPage from './pages/WaitlistPage'
import AuthenticatedApp from './pages/AuthenticatedApp'
import PublicGrantView from './pages/PublicGrantView'
import DeviceAuthPage from './pages/DeviceAuthPage'

function App() {
  const [session, setSession] = useState(DEV_MODE ? { user: { email: 'dev@localhost' } } : null)
  const [loading, setLoading] = useState(!DEV_MODE)

  useEffect(() => {
    if (DEV_MODE) {
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <Router>
      <Routes>
        <Route path="/share/:shareToken" element={<PublicGrantView />} />
        <Route path="/auth/device" element={<DeviceAuthPage />} />
        <Route path="*" element={
          loading ? (
            <div className="min-h-screen flex items-center justify-center bg-secondary-50">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
            </div>
          ) : !session ? (
            <LoginPage />
          ) : !isAllowedEmail(session.user?.email) ? (
            <WaitlistPage email={session.user?.email} onSignOut={handleSignOut} />
          ) : (
            <AuthenticatedApp session={session} onSignOut={handleSignOut} />
          )
        } />
      </Routes>
    </Router>
  )
}

export default App
