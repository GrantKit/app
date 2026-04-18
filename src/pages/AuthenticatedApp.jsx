import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { cn } from '../utils/cn'
import { getActiveGrants, getArchivedGrants, archiveGrant, restoreGrant } from '../lib/supabase'

const GrantDetail = lazy(() => import('./GrantDetail'))

function GrantDetailLoadingState() {
  return (
    <div className="flex items-center justify-center h-96">
      <p className="marginnote">loading grant…</p>
    </div>
  )
}

function formatDeadline(deadline) {
  if (!deadline) return null
  try {
    const d = new Date(deadline)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  } catch {
    return deadline
  }
}

export default function AuthenticatedApp({ session, onSignOut }) {
  const [grants, setGrants] = useState([])
  const [showArchived, setShowArchived] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const loadGrants = async () => {
      const { data } = showArchived ? await getArchivedGrants() : await getActiveGrants()
      setGrants(data || [])
    }
    loadGrants()
  }, [showArchived])

  const refreshGrants = async () => {
    const { data } = showArchived ? await getArchivedGrants() : await getActiveGrants()
    setGrants(data || [])
  }

  const handleArchive = async (grantId, reason = 'other') => {
    await archiveGrant(grantId, reason)
    refreshGrants()
  }

  const handleRestore = async (grantId) => {
    await restoreGrant(grantId, 'draft')
    refreshGrants()
  }

  const defaultGrant = grants.length > 0 ? grants[0].id : null

  return (
    <div className="min-h-screen bg-paper text-ink flex">
      {/* Mobile header */}
      <header className="md:hidden fixed top-0 left-0 right-0 bg-paper border-b border-rule z-30 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open menu"
          className="text-ink p-2 -ml-2"
        >
          <span className="font-mono text-lg tracking-[0.08em]">≡</span>
        </button>
        <a href="https://grantkit.io" className="display text-lg leading-none">GrantKit</a>
        <div className="w-8" />
      </header>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <button
          aria-label="Close menu"
          className="md:hidden fixed inset-0 bg-ink/20 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar (mobile slide-out) */}
      <aside
        className={cn(
          'md:hidden fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-paper z-50 overflow-y-auto border-r border-rule transform transition-transform duration-300',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent
          grants={grants}
          showArchived={showArchived}
          setShowArchived={setShowArchived}
          session={session}
          onSignOut={onSignOut}
          onNavigate={() => setMobileMenuOpen(false)}
        />
      </aside>

      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex md:flex-col w-80 h-screen fixed overflow-y-auto border-r border-rule bg-paper z-20">
        <SidebarContent
          grants={grants}
          showArchived={showArchived}
          setShowArchived={setShowArchived}
          session={session}
          onSignOut={onSignOut}
        />
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-80 min-h-screen pt-16 md:pt-0">
        <div className="container-page py-10 md:py-14">
          <Routes>
            <Route
              path="/"
              element={
                defaultGrant ? (
                  <Navigate to={`/${defaultGrant}`} replace />
                ) : (
                  <EmptyState showArchived={showArchived} />
                )
              }
            />
            <Route
              path="/:grantId"
              element={
                <Suspense fallback={<GrantDetailLoadingState />}>
                  <GrantDetail
                    onArchive={handleArchive}
                    onRestore={handleRestore}
                    showArchived={showArchived}
                  />
                </Suspense>
              }
            />
          </Routes>
        </div>
      </main>
    </div>
  )
}

function SidebarContent({ grants, showArchived, setShowArchived, session, onSignOut, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      {/* Bookplate */}
      <div className="px-6 pt-8 pb-6 border-b border-rule">
        <a href="https://grantkit.io" className="flex items-baseline gap-2">
          <span className="display text-2xl leading-none">GrantKit</span>
        </a>
        <p className="marginnote mt-2">a tool for writing grants as files</p>
      </div>

      {/* Tabs */}
      <div className="px-6 pt-6 pb-4">
        <p className="eyebrow mb-3">Proposals</p>
        <div className="flex gap-0 border border-rule">
          <button
            onClick={() => setShowArchived(false)}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-mono tracking-[0.12em] uppercase transition-colors',
              !showArchived ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            )}
          >
            Active
          </button>
          <button
            onClick={() => setShowArchived(true)}
            className={cn(
              'flex-1 px-3 py-2 text-xs font-mono tracking-[0.12em] uppercase border-l border-rule transition-colors',
              showArchived ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
            )}
          >
            Archived
          </button>
        </div>
      </div>

      {/* Grant list — Table of Contents */}
      <nav className="flex-1 px-6 overflow-y-auto">
        {grants.length === 0 && (
          <div className="py-14 text-center">
            <p className="eyebrow mb-2">Empty</p>
            <p className="text-sm text-muted">
              {showArchived ? 'No archived proposals.' : 'No proposals yet.'}
            </p>
            {!showArchived && (
              <p className="mt-5 footnote max-w-[28ch] mx-auto">
                Run <code className="font-mono">grantkit sync pull</code> in a
                project directory to populate.
              </p>
            )}
          </div>
        )}

        <ol className="space-y-0">
          {grants.map((grant, index) => (
            <li key={grant.id}>
              <NavLink
                to={`/${grant.id}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'block py-3 pr-2 border-b border-rule-soft transition-colors group',
                    isActive ? 'text-ink' : 'text-muted hover:text-ink'
                  )
                }
              >
                {({ isActive }) => (
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-faint w-6 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={cn(
                          'text-[0.95rem] leading-snug truncate',
                          isActive ? 'text-ink' : ''
                        )}
                      >
                        {isActive ? (
                          <span className="display-italic">{grant.name}</span>
                        ) : (
                          grant.name
                        )}
                      </div>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-faint truncate">
                          {grant.foundation}
                        </span>
                        {grant.deadline && (
                          <span className="font-mono text-[0.625rem] tracking-[0.08em] text-faint shrink-0">
                            · due {formatDeadline(grant.deadline)}
                          </span>
                        )}
                      </div>
                    </div>
                    {isActive && <span className="text-accent font-mono text-sm shrink-0">·</span>}
                  </div>
                )}
              </NavLink>
            </li>
          ))}
        </ol>
      </nav>

      {/* User colophon */}
      <div className="px-6 py-5 border-t border-rule">
        <div className="mb-3">
          <p className="eyebrow">Signed in</p>
          <p className="text-sm text-ink truncate" title={session.user.email}>
            {session.user.email}
          </p>
        </div>
        <button onClick={onSignOut} className="btn-ghost text-sm">
          Sign out
        </button>
      </div>
    </div>
  )
}

function EmptyState({ showArchived }) {
  return (
    <div className="container-reading py-24 text-center">
      <div className="chapter-label justify-center mb-5">
        <span>Empty desk</span>
      </div>
      <h2 className="display text-[2rem] mb-4">
        Nothing {showArchived ? 'archived' : 'to read'} yet.
      </h2>
      <p className="text-muted max-w-[36ch] mx-auto leading-[1.65]">
        Your grants will appear here once the CLI has synced them up.
        Run <code className="font-mono text-ink">grantkit sync pull</code> in
        a project folder, or create one directly in Supabase.
      </p>
    </div>
  )
}
