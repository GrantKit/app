import { useState, useEffect } from 'react'
import { supabase, completeDeviceAuth } from '../lib/supabase'

export default function DeviceAuthPage() {
  const searchParams = new URLSearchParams(window.location.search)
  const deviceCode = searchParams.get('code')

  const [status, setStatus] = useState(deviceCode ? 'loading' : 'error')
  const [error, setError] = useState(
    deviceCode ? null : 'No device code provided. Run `grantkit auth login` from the CLI to begin.'
  )
  const [session, setSession] = useState(null)

  useEffect(() => {
    if (!deviceCode) return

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
            setError('Device code expired or already used. Run `grantkit auth login` again.')
          } else {
            setError(completeError.message)
          }
          setStatus('error')
        } else if (!data) {
          setError('Device code not found or already used. Run `grantkit auth login` again.')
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
    <div className="min-h-screen bg-paper flex items-center justify-center p-6">
      <div className="pageframe max-w-lg w-full p-10 md:p-12">
        <div className="chapter-label mb-8">
          <span>CLI authentication</span>
        </div>

        {status === 'loading' && (
          <>
            <h1 className="text-[2rem] leading-[1.05] mb-4">
              Establishing session
              <span className="cursor" />
            </h1>
            <p className="marginnote">Reading the device code you issued from the terminal…</p>
          </>
        )}

        {status === 'signing_in' && (
          <>
            <h1 className="text-[2rem] leading-[1.1] mb-5">
              Authorize
              <span className="display-italic text-accent"> this terminal.</span>
            </h1>
            <p className="text-muted leading-[1.65] mb-8 max-w-[42ch]">
              Sign in with Google. We'll hand the CLI an access token scoped
              to your account so <code className="font-mono">grantkit sync</code>
              {' '}can read and write your grants.
            </p>
            <button onClick={handleSignIn} className="btn btn-primary w-full md:w-auto">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Sign in with Google
            </button>
            <p className="mt-8 footnote">
              Code: <code className="font-mono text-ink">{deviceCode}</code>
            </p>
          </>
        )}

        {status === 'authorizing' && (
          <>
            <h1 className="text-[2rem] leading-[1.05] mb-4">
              Handing off to your terminal
              <span className="cursor" />
            </h1>
            <p className="marginnote">Writing credentials to <code className="font-mono">~/.grantkit/credentials.json</code>…</p>
          </>
        )}

        {status === 'success' && (
          <>
            <p className="eyebrow mb-3 text-accent">✓ Authorized</p>
            <h1 className="text-[2rem] leading-[1.05] mb-5">
              Your CLI is
              <span className="display-italic text-accent"> signed in.</span>
            </h1>
            <p className="text-muted leading-[1.65] mb-8 max-w-[42ch]">
              You can close this window and return to your terminal. The next
              <code className="font-mono"> grantkit sync pull</code> will succeed.
            </p>
            <div className="terminal">
              <div className="terminal-chrome">terminal</div>
              <pre className="terminal-body"><span style={{color:'var(--color-accent)'}}>$</span> grantkit sync pull
<span style={{color:'#9ec4a8'}}>✓</span> Pulled 3 grants, 18 responses</pre>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <p className="eyebrow mb-3 text-accent">✕ Authorization failed</p>
            <h1 className="text-[2rem] leading-[1.05] mb-5">
              Something got in the way.
            </h1>
            <p className="text-ink leading-[1.65] mb-6 max-w-[42ch]">
              {error}
            </p>
            <p className="footnote">
              Run <code className="font-mono text-ink">grantkit auth login</code> again to issue a fresh code.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
