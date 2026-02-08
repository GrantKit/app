import { useState, useEffect } from 'react'
import { Terminal, Check, X } from 'lucide-react'
import { supabase, completeDeviceAuth } from '../lib/supabase'

export default function DeviceAuthPage() {
  const searchParams = new URLSearchParams(window.location.search)
  const deviceCode = searchParams.get('code')

  const [status, setStatus] = useState(deviceCode ? 'loading' : 'error')
  const [error, setError] = useState(deviceCode ? null : 'No device code provided. Please start authentication from the CLI.')
  const [session, setSession] = useState(null)

  useEffect(() => {
    if (!deviceCode) {
      return
    }

    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      if (existingSession) {
        setSession(existingSession)
        setStatus('authorizing')
      } else {
        setStatus('signing_in')
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === 'SIGNED_IN' && newSession) {
        setSession(newSession)
        setStatus('authorizing')
      }
    })

    return () => subscription.unsubscribe()
  }, [deviceCode])

  useEffect(() => {
    const completeAuth = async () => {
      try {
        const { data, error: completeError } = await completeDeviceAuth(deviceCode, session)

        if (completeError) {
          if (completeError.message?.includes('No rows') || completeError.code === 'PGRST116') {
            setError('Device code expired or already used. Please run "grantkit auth login" again.')
          } else {
            setError(completeError.message)
          }
          setStatus('error')
        } else if (!data) {
          setError('Device code not found or already used. Please run "grantkit auth login" again.')
          setStatus('error')
        } else {
          setStatus('success')
        }
      } catch (err) {
        setError(err.message)
        setStatus('error')
      }
    }

    if (status === 'authorizing' && session && deviceCode) {
      completeAuth()
    }
  }, [status, session, deviceCode])

  const handleSignIn = async () => {
    setStatus('signing_in')
    const redirectUrl = window.location.href
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl },
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary-50 to-white flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-secondary-200 shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <Terminal className="w-8 h-8" />
        </div>

        {status === 'loading' && (
          <>
            <h1 className="text-2xl font-bold text-secondary-900 mb-3">
              CLI Authentication
            </h1>
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-200 border-t-primary-600 mx-auto" />
          </>
        )}

        {status === 'signing_in' && (
          <>
            <h1 className="text-2xl font-bold text-secondary-900 mb-3">
              Sign in to authorize CLI
            </h1>
            <p className="text-secondary-600 mb-6">
              Sign in with Google to authorize the GrantKit CLI on your device.
            </p>
            <button
              onClick={handleSignIn}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>
          </>
        )}

        {status === 'authorizing' && (
          <>
            <h1 className="text-2xl font-bold text-secondary-900 mb-3">
              Authorizing...
            </h1>
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary-200 border-t-primary-600 mx-auto" />
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-secondary-900 mb-3">
              CLI Authorized!
            </h1>
            <p className="text-secondary-600 mb-6">
              You can close this window and return to your terminal.
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <X className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-secondary-900 mb-3">
              Authorization Failed
            </h1>
            <p className="text-red-600 mb-6">
              {error || 'Something went wrong. Please try again.'}
            </p>
            <p className="text-secondary-500 text-sm">
              Run <code className="bg-secondary-100 px-2 py-1 rounded">grantkit auth login</code> to try again.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
