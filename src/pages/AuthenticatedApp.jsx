import { useState, useEffect } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { FileText, LogOut, User, Archive, Menu, X, FolderOpen } from 'lucide-react'
import { cn } from '../utils/cn'
import { getActiveGrants, getArchivedGrants, archiveGrant, restoreGrant } from '../lib/supabase'
import GrantDetail from './GrantDetail'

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
    <div className="min-h-screen hero-gradient text-secondary-900 flex">
      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 glass border-b border-midnight-100/50 z-30 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 -ml-2 text-midnight-600 hover:text-midnight-900 hover:bg-midnight-100 rounded-xl transition-colors"
        >
          <Menu size={24} />
        </button>
        <a href="https://grantkit.io" className="flex items-center gap-2">
          <img src="/logo.svg" alt="GrantKit" className="h-8 w-auto rounded-lg" />
          <span className="font-bold text-midnight-900 tracking-tight">GrantKit</span>
        </a>
        <div className="w-10" />
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-midnight-900/60 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Slide-out Menu */}
      <aside className={cn(
        "md:hidden fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white z-50 transform transition-transform duration-300 overflow-y-auto shadow-2xl",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-5 border-b border-midnight-100 flex items-center justify-between sidebar-brand">
          <a href="https://grantkit.io" className="flex items-center gap-3">
            <div className="relative">
              <img src="/logo.svg" alt="GrantKit" className="h-10 w-auto rounded-xl" />
              <div className="absolute -inset-1 bg-electric-500/20 rounded-xl blur-lg -z-10" />
            </div>
            <span className="text-xl font-bold text-midnight-900 tracking-tight">GrantKit</span>
          </a>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 text-midnight-400 hover:text-midnight-600 hover:bg-midnight-100 rounded-xl transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        <div className="p-4 border-b border-midnight-100">
          <p className="text-xs text-midnight-500 font-semibold tracking-wider uppercase mb-3 flex items-center gap-2">
            <FolderOpen size={12} />
            Grant Applications
          </p>
          <div className="flex gap-2 p-1 bg-midnight-100 rounded-xl">
            <button
              onClick={() => setShowArchived(false)}
              className={cn(
                "flex-1 px-4 py-2 text-xs font-medium rounded-lg transition-all",
                !showArchived
                  ? "bg-white text-midnight-900 shadow-sm"
                  : "text-midnight-500 hover:text-midnight-700"
              )}
            >
              Active
            </button>
            <button
              onClick={() => setShowArchived(true)}
              className={cn(
                "flex-1 px-4 py-2 text-xs font-medium rounded-lg transition-all",
                showArchived
                  ? "bg-white text-midnight-900 shadow-sm"
                  : "text-midnight-500 hover:text-midnight-700"
              )}
            >
              <Archive size={12} className="inline mr-1" />
              Archived
            </button>
          </div>
        </div>
        <nav className="p-3 space-y-1">
          {grants.map((grant, index) => (
            <NavLink
              key={grant.id}
              to={`/${grant.id}`}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                cn(
                  "block px-4 py-3 rounded-xl text-sm transition-all animate-fade-in",
                  isActive
                    ? "bg-white text-midnight-900 font-medium shadow-md"
                    : "text-midnight-600 hover:bg-midnight-50"
                )
              }
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="truncate font-medium">{grant.name}</div>
              <div className="text-xs text-midnight-400 mt-0.5 truncate">{grant.foundation}</div>
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-midnight-100 mt-auto bg-midnight-50/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-electric-500/20 to-electric-500/5 rounded-xl flex items-center justify-center border border-electric-500/20">
              <User size={16} className="text-electric-600" />
            </div>
            <div className="flex-1 min-w-0 text-sm text-midnight-700 truncate font-medium">
              {session.user.email}
            </div>
          </div>
          <button
            onClick={onSignOut}
            className="w-full btn btn-ghost text-sm"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Desktop Sidebar */}
      <aside className="w-80 h-screen fixed overflow-y-auto hidden md:flex flex-col z-20 border-r border-midnight-100 bg-white/80 backdrop-blur-xl">
        <div className="p-6 border-b border-midnight-100 sticky top-0 bg-white/95 backdrop-blur z-10 sidebar-brand">
          <a
            href="https://grantkit.io"
            className="flex items-center gap-3 mb-4 hover:opacity-80 transition-opacity"
            title="GrantKit home"
          >
            <div className="relative">
              <img src="/logo.svg" alt="GrantKit" className="h-10 w-auto rounded-xl" />
              <div className="absolute -inset-1 bg-electric-500/20 rounded-xl blur-lg -z-10" />
            </div>
            <span className="text-xl font-bold text-midnight-900 tracking-tight">GrantKit</span>
          </a>
          <p className="text-xs text-midnight-500 font-semibold tracking-wider uppercase mb-3 flex items-center gap-2">
            <FolderOpen size={12} />
            Grant Applications
          </p>
          <div className="flex gap-2 p-1 bg-midnight-100 rounded-xl">
            <button
              onClick={() => setShowArchived(false)}
              className={cn(
                "flex-1 px-4 py-2 text-xs font-medium rounded-lg transition-all",
                !showArchived
                  ? "bg-white text-midnight-900 shadow-sm"
                  : "text-midnight-500 hover:text-midnight-700"
              )}
            >
              Active
            </button>
            <button
              onClick={() => setShowArchived(true)}
              className={cn(
                "flex-1 px-4 py-2 text-xs font-medium rounded-lg transition-all",
                showArchived
                  ? "bg-white text-midnight-900 shadow-sm"
                  : "text-midnight-500 hover:text-midnight-700"
              )}
            >
              <Archive size={12} className="inline mr-1" />
              Archived
            </button>
          </div>
        </div>

        <nav className="p-3 flex-1 space-y-1 overflow-y-auto scrollbar-hide">
          {grants.map((grant, index) => (
            <NavLink
              key={grant.id}
              to={`/${grant.id}`}
              className={({ isActive }) =>
                cn(
                  "block px-4 py-3 rounded-xl text-sm transition-all duration-200 group animate-fade-in",
                  isActive
                    ? "bg-white text-midnight-900 font-medium shadow-md border border-midnight-100"
                    : "text-midnight-600 hover:bg-midnight-50 hover:text-midnight-900"
                )
              }
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors",
                  "bg-midnight-100 text-midnight-500 group-hover:bg-electric-500/10 group-hover:text-electric-600"
                )}>
                  <FileText size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="truncate font-medium leading-snug">{grant.name}</div>
                  <div className="text-xs mt-0.5 truncate text-midnight-400 group-hover:text-midnight-500">
                    {grant.foundation}
                  </div>
                </div>
              </div>
            </NavLink>
          ))}

          {grants.length === 0 && (
            <div className="text-center py-12 text-midnight-400">
              <div className="w-12 h-12 rounded-2xl bg-midnight-100 flex items-center justify-center mx-auto mb-3">
                <FolderOpen size={24} className="text-midnight-300" />
              </div>
              <p className="text-sm font-medium">No grants yet</p>
              <p className="text-xs text-midnight-300 mt-1">Create one to get started</p>
            </div>
          )}
        </nav>

        <div className="p-4 border-t border-midnight-100 bg-midnight-50/50">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-electric-500/20 to-electric-500/5 rounded-xl flex items-center justify-center border border-electric-500/20">
              <User size={16} className="text-electric-600" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-midnight-700 truncate">
                {session.user.email}
              </div>
            </div>
          </div>
          <button
            onClick={onSignOut}
            className="w-full btn btn-ghost text-sm"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-80 min-h-screen pt-16 md:pt-0">
        <div className="max-w-7xl mx-auto p-6 md:p-10 lg:p-12">
          <Routes>
            <Route path="/" element={defaultGrant ? <Navigate to={`/${defaultGrant}`} replace /> : (
              <div className="text-center py-24">
                <div className="w-16 h-16 rounded-2xl bg-midnight-100 flex items-center justify-center mx-auto mb-4">
                  <FolderOpen size={32} className="text-midnight-300" />
                </div>
                <p className="text-lg font-medium text-midnight-500">No grants yet</p>
                <p className="text-midnight-400 mt-1">Create your first grant to get started</p>
              </div>
            )} />
            <Route path="/:grantId" element={<GrantDetail onArchive={handleArchive} onRestore={handleRestore} showArchived={showArchived} />} />
          </Routes>
        </div>
      </main>
    </div>
  )
}
