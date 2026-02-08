import { useState, useEffect } from 'react'
import { Users, X, Mail, Building, User, Check, Copy, Link, Trash2 } from 'lucide-react'
import { cn } from '../utils/cn'
import { getGrantPermissions, addPermission, removePermission, updatePermissionRole, generateShareToken } from '../lib/supabase'

export default function PermissionsModal({ grantId, grant, isOpen, onClose, onGrantUpdate }) {
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [newEmail, setNewEmail] = useState('')
  const [newDomain, setNewDomain] = useState('')
  const [newRole, setNewRole] = useState('viewer')
  const [addMode, setAddMode] = useState('email')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [linkCopied, setLinkCopied] = useState(false)
  const [generatingLink, setGeneratingLink] = useState(false)

  const shareUrl = grant?.share_token
    ? `${window.location.origin}/share/${grant.share_token}`
    : null

  const handleCopyLink = async () => {
    if (!shareUrl) {
      setGeneratingLink(true)
      const { token } = await generateShareToken(grantId)
      setGeneratingLink(false)
      if (token) {
        const url = `${window.location.origin}/share/${token}`
        await navigator.clipboard.writeText(url)
        setLinkCopied(true)
        setTimeout(() => setLinkCopied(false), 2000)
        if (onGrantUpdate) onGrantUpdate()
      }
    } else {
      await navigator.clipboard.writeText(shareUrl)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }

  useEffect(() => {
    if (isOpen) {
      loadPermissions()
    }
  }, [isOpen, grantId])

  const loadPermissions = async () => {
    setLoading(true)
    const { data } = await getGrantPermissions(grantId)
    setPermissions(data || [])
    setLoading(false)
  }

  const handleAdd = async () => {
    if (addMode === 'email' && !newEmail) return
    if (addMode === 'domain' && !newDomain) return

    setSaving(true)
    setError(null)
    const { data, error: addError } = await addPermission(grantId, {
      email: addMode === 'email' ? newEmail : null,
      domain: addMode === 'domain' ? newDomain : null,
      role: newRole
    })

    if (addError) {
      console.error('Permission add error:', addError)
      setError(addError.message || 'Failed to add permission')
    } else {
      setNewEmail('')
      setNewDomain('')
      await loadPermissions()
    }
    setSaving(false)
  }

  const handleRemove = async (permissionId) => {
    await removePermission(permissionId)
    await loadPermissions()
  }

  const handleRoleChange = async (permissionId, role) => {
    await updatePermissionRole(permissionId, role)
    await loadPermissions()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 max-h-[80vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-secondary-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-secondary-900 flex items-center gap-2">
              <Users size={24} className="text-primary-600" />
              Share Grant
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-secondary-100 rounded-lg transition-colors">
              <X size={20} className="text-secondary-500" />
            </button>
          </div>
          <p className="text-sm text-secondary-500 mt-1">
            Control who can view or edit this grant proposal
          </p>
        </div>

        <div className="p-6 border-b border-secondary-200 bg-secondary-50">
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setAddMode('email')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                addMode === 'email'
                  ? "bg-primary-600 text-white"
                  : "bg-white text-secondary-600 hover:bg-secondary-100"
              )}
            >
              <Mail size={14} /> Person
            </button>
            <button
              onClick={() => setAddMode('domain')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                addMode === 'domain'
                  ? "bg-primary-600 text-white"
                  : "bg-white text-secondary-600 hover:bg-secondary-100"
              )}
            >
              <Building size={14} /> Domain
            </button>
          </div>

          <div className="flex gap-2">
            {addMode === 'email' ? (
              <input
                type="email"
                placeholder="Enter email address"
                value={newEmail}
                onChange={e => setNewEmail(e.target.value)}
                className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            ) : (
              <div className="flex-1 flex items-center gap-1">
                <span className="text-secondary-400 text-sm">Anyone @</span>
                <input
                  type="text"
                  placeholder="policyengine.org"
                  value={newDomain}
                  onChange={e => setNewDomain(e.target.value)}
                  className="flex-1 px-3 py-2 border border-secondary-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            )}
            <select
              value={newRole}
              onChange={e => setNewRole(e.target.value)}
              className="px-3 py-2 border border-secondary-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="viewer">Viewer</option>
              <option value="editor">Editor</option>
            </select>
            <button
              onClick={handleAdd}
              disabled={saving || (addMode === 'email' && !newEmail) || (addMode === 'domain' && !newDomain)}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Adding...' : 'Add'}
            </button>
          </div>
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="p-6 overflow-y-auto max-h-[40vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-200 border-t-primary-600"></div>
            </div>
          ) : permissions.length === 0 ? (
            <div className="text-center py-8 text-secondary-400">
              <Users size={32} className="mx-auto mb-2 opacity-50" />
              <p>No one else has access yet</p>
              <p className="text-sm mt-1">Add people or domains above</p>
            </div>
          ) : (
            <div className="space-y-3">
              {permissions.map(perm => (
                <div key={perm.id} className="flex items-center justify-between p-3 bg-secondary-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      perm.domain ? "bg-purple-100 text-purple-600" : "bg-primary-100 text-primary-600"
                    )}>
                      {perm.domain ? <Building size={18} /> : <User size={18} />}
                    </div>
                    <div>
                      <div className="font-medium text-secondary-900">
                        {perm.domain ? `Anyone @${perm.domain}` : perm.user_email}
                      </div>
                      <div className="text-xs text-secondary-400">
                        {perm.domain ? 'Domain access' : 'Individual access'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={perm.role}
                      onChange={e => handleRoleChange(perm.id, e.target.value)}
                      className="px-2 py-1 border border-secondary-200 rounded text-sm bg-white"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                    </select>
                    <button
                      onClick={() => handleRemove(perm.id)}
                      className="p-1.5 hover:bg-red-100 text-secondary-400 hover:text-red-600 rounded transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-secondary-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary-100 flex items-center justify-center">
                <Link size={18} className="text-secondary-600" />
              </div>
              <div>
                <div className="font-medium text-secondary-900 text-sm">Anyone with the link</div>
                <div className="text-xs text-secondary-500">
                  {shareUrl ? 'Can view this grant' : 'No link created yet'}
                </div>
              </div>
            </div>
            <button
              onClick={handleCopyLink}
              disabled={generatingLink}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                linkCopied
                  ? "bg-green-100 text-green-700"
                  : "bg-primary-100 text-primary-700 hover:bg-primary-200 disabled:opacity-50"
              )}
            >
              {generatingLink ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-300 border-t-primary-600" />
                  Creating...
                </>
              ) : linkCopied ? (
                <>
                  <Check size={16} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copy link
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
