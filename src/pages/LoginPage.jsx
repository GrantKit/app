import { useState } from 'react'

export default function LoginPage({ onSignIn }) {
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setErrorMessage('')
    try {
      const result = await onSignIn()
      if (result?.error) throw result.error
    } catch (error) {
      setErrorMessage(error?.message || 'Unable to start Google sign in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      {/* Header */}
      <header className="container-page flex items-baseline justify-between py-8 border-b border-rule">
        <a href="https://grantkit.io" className="flex items-baseline gap-3">
          <span className="display text-2xl leading-none">GrantKit</span>
          <span className="hidden md:inline marginnote">grants as files for AI agents</span>
        </a>
        <nav className="flex items-center gap-6 text-sm">
          <a className="link hidden sm:inline" href="https://grantkit.io/thesis">Thesis</a>
          <a className="link hidden sm:inline" href="https://grantkit.io/plugin">Plugin</a>
          <a className="link hidden sm:inline" href="https://docs.grantkit.io">Docs</a>
          <a className="link hidden sm:inline" href="https://github.com/GrantKit/grantkit">Source</a>
        </nav>
      </header>

      {/* Main */}
      <main className="flex-1 container-page py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: greeting + sign in */}
          <div className="lg:col-span-6 reveal">
            <div className="chapter-label mb-8">
              <span>Sign in</span>
            </div>

            <h1 className="display text-[clamp(2.5rem,5vw,4rem)] leading-[0.95] mb-8">
              Welcome back
              <span className="block display-italic text-accent">to your desk.</span>
            </h1>

            <p className="text-lg text-muted max-w-[42ch] leading-[1.6] mb-10">
              GrantKit keeps your proposals safe in the cloud, so your agents
              can edit them locally and your teammates can see the current
              draft. Sign in with Google to begin.
            </p>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="btn btn-primary text-base px-6 py-3.5 disabled:opacity-60"
            >
              {loading ? 'Signing in…' : (<>
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign in with Google
              </>)}
            </button>

            {errorMessage && (
              <p role="alert" className="mt-5 max-w-[42ch] text-sm text-accent border-l-2 border-accent pl-4">
                {errorMessage}
              </p>
            )}

            <p className="mt-10 footnote max-w-[42ch]">
              Or skip the app entirely: <code className="font-mono">pip install grantkit</code>{' '}
              and <code className="font-mono">grantkit auth login</code> for the CLI.
            </p>
          </div>

          {/* Right: what's inside, editorial sidebar */}
          <div className="lg:col-span-6 lg:pl-8 reveal reveal-delay-2">
            <div className="pageframe p-7 md:p-10">
              <p className="eyebrow mb-4">Inside the app</p>
              <dl className="space-y-6">
                <div>
                  <dt className="text-[1.125rem] mb-1">Your grants, rendered for reading.</dt>
                  <dd className="text-muted text-sm leading-[1.7]">
                    Browse every proposal, deadline, and response. Serif body,
                    comfortable measure, word-count marginalia.
                  </dd>
                </div>
                <div className="rule pt-6">
                  <dt className="text-[1.125rem] mb-1">A shareable link for program officers.</dt>
                  <dd className="text-muted text-sm leading-[1.7]">
                    One URL reviewers can open. No account required.
                  </dd>
                </div>
                <div className="rule pt-6">
                  <dt className="text-[1.125rem] mb-1">Device auth for the CLI.</dt>
                  <dd className="text-muted text-sm leading-[1.7]">
                    <code className="font-mono">grantkit auth login</code> finishes here.
                  </dd>
                </div>
                <div className="rule pt-6">
                  <dt className="text-[1.125rem] mb-1">Collaborator permissions.</dt>
                  <dd className="text-muted text-sm leading-[1.7]">
                    Editors, viewers, whole-domain access via Supabase RLS.
                  </dd>
                </div>
              </dl>
            </div>
            <p className="marginnote mt-4 text-right">
              The heavy lifting happens at <code className="font-mono">~/grants/</code>.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container-page pt-8 pb-12">
        <hr className="rule mb-6" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 footnote">
          <p>Built by <a className="link" href="https://policyengine.org">PolicyEngine</a>. MIT licensed.</p>
          <p className="font-mono tracking-[0.08em]">GRANTKIT · V0.1</p>
        </div>
      </footer>
    </div>
  )
}
