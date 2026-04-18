import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { DEV_MODE, isAllowedEmail } from './utils/auth'
import LoginPage from './pages/LoginPage'

const WaitlistPage = lazy(() => import('./pages/WaitlistPage'))
const AuthenticatedApp = lazy(() => import('./pages/AuthenticatedApp'))
const PublicGrantView = lazy(() => import('./pages/PublicGrantView'))
const DeviceAuthPage = lazy(() => import('./pages/DeviceAuthPage'))

function FullScreenSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-baseline gap-2">
          <span className="display text-2xl">GrantKit</span>
          <span className="marginnote">loading</span>
        </div>
        <div className="flex gap-1" aria-hidden="true">
          <span className="spinner-dot" style={{ animation: 'reveal 800ms ease-in-out infinite alternate' }} />
          <span className="spinner-dot" style={{ animation: 'reveal 800ms ease-in-out infinite alternate 120ms' }} />
          <span className="spinner-dot" style={{ animation: 'reveal 800ms ease-in-out infinite alternate 240ms' }} />
        </div>
      </div>
    </div>
  )
}

function App() {
  const authModuleRef = useRef(null)
  const authModulePromiseRef = useRef(null)
  const [session, setSession] = useState(DEV_MODE ? { user: { email: 'dev@localhost' } } : null)
  const [loading, setLoading] = useState(!DEV_MODE)

  async function loadAuthModule() {
    if (authModuleRef.current) {
      return authModuleRef.current
    }

    if (!authModulePromiseRef.current) {
      authModulePromiseRef.current = import('./lib/supabase')
        .then((module) => {
          authModuleRef.current = module
          return module
        })
        .catch((error) => {
          authModulePromiseRef.current = null
          throw error
        })
    }

    return authModulePromiseRef.current
  }

  useEffect(() => {
    if (DEV_MODE) {
      return
    }

    let active = true
    let unsubscribe = null

    const initializeAuth = async () => {
      try {
        const module = await loadAuthModule()
        const { data: { session: initialSession } } = await module.supabase.auth.getSession()

        if (!active) {
          return
        }

        setSession(initialSession)
        setLoading(false)

        const { data: { subscription } } = module.supabase.auth.onAuthStateChange((_event, nextSession) => {
          if (active) {
            setSession(nextSession)
          }
        })

        unsubscribe = () => subscription.unsubscribe()
      } catch {
        if (active) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  const handleSignOut = async () => {
    const module = await loadAuthModule()
    await module.signOut()
  }

  const handleSignIn = async () => {
    const module = await loadAuthModule()
    return module.signInWithGoogle()
  }

  return (
    <Router>
      <Suspense fallback={<FullScreenSpinner />}>
        <Routes>
          <Route path="/share/:shareToken" element={<PublicGrantView />} />
          <Route path="/auth/device" element={<DeviceAuthPage />} />
          <Route path="*" element={
            loading ? (
              <FullScreenSpinner />
            ) : !session ? (
              <LoginPage onSignIn={handleSignIn} />
            ) : !isAllowedEmail(session.user?.email) ? (
              <WaitlistPage email={session.user?.email} onSignOut={handleSignOut} />
            ) : (
              <AuthenticatedApp session={session} onSignOut={handleSignOut} />
            )
          } />
        </Routes>
      </Suspense>
    </Router>
  )
}

export default App
