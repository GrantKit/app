import { lazy, Suspense, useState } from 'react'
import { FileText, CheckCircle, Copy, X, Mail, Send, FileKey, Trash2 } from 'lucide-react'
import { cn } from '../utils/cn'
import { copyToClipboard } from '../utils/clipboard'

const BasicMarkdown = lazy(() => import('./BasicMarkdown'))

export default function InternalDocumentCard({ doc, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState(doc.content || '')
  const [title, setTitle] = useState(doc.title || '')
  const [recipient, setRecipient] = useState(doc.recipient || '')
  const [copied, setCopied] = useState(false)

  const docTypeIcons = {
    letter_request: Mail,
    email: Send,
    budget: FileText,
    notes: FileKey,
  }
  const Icon = docTypeIcons[doc.doc_type] || FileKey

  const statusColors = {
    draft: 'text-amber-700 bg-amber-50 border-amber-200',
    sent: 'text-blue-700 bg-blue-50 border-blue-200',
    received: 'text-green-700 bg-green-50 border-green-200',
  }

  const handleCopy = async (e) => {
    e.stopPropagation()
    const success = await copyToClipboard(content)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleSave = async () => {
    await onUpdate(doc.id, { title, recipient, content })
    setEditing(false)
  }

  return (
    <>
      <div
        className="border rounded-xl p-4 hover:shadow-md transition-all cursor-pointer bg-white border-secondary-200 group"
        onClick={() => setExpanded(true)}
      >
        <div className="flex items-start gap-3">
          <div className="p-2 bg-secondary-100 text-secondary-600 rounded-lg">
            <Icon size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-secondary-900 truncate">{doc.title}</h4>
            {doc.recipient && (
              <p className="text-sm text-secondary-500 truncate">To: {doc.recipient}</p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full border font-medium",
                statusColors[doc.status] || statusColors.draft
              )}>
                {doc.status || 'draft'}
              </span>
              <span className="text-xs text-secondary-400">
                {doc.doc_type?.replace('_', ' ')}
              </span>
            </div>
          </div>
          <button
            onClick={handleCopy}
            className={cn(
              "p-2 rounded-lg transition-all opacity-0 group-hover:opacity-100",
              copied ? "bg-primary-100 text-primary-700" : "bg-secondary-100 text-secondary-600 hover:bg-secondary-200"
            )}
            title="Copy content"
          >
            {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="fixed inset-0 bg-secondary-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => { setExpanded(false); setEditing(false) }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-secondary-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-secondary-100 text-secondary-600 rounded-lg">
                  <Icon size={20} />
                </div>
                <div>
                  <span className="text-xs text-secondary-500 uppercase font-semibold">
                    {doc.doc_type?.replace('_', ' ')} · Private
                  </span>
                  <h2 className="text-lg font-bold text-secondary-900">{doc.title}</h2>
                </div>
              </div>
              <div className="flex gap-2">
                {!editing && (
                  <button onClick={() => setEditing(true)} className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">
                    Edit
                  </button>
                )}
                <button onClick={() => onDelete(doc.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                  <Trash2 size={18} />
                </button>
                <button onClick={() => { setExpanded(false); setEditing(false) }} className="p-2 text-secondary-400 hover:text-secondary-600 rounded-lg">
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-secondary-50/50">
              {editing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-secondary-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Recipient</label>
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      className="w-full px-3 py-2 border border-secondary-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      placeholder="e.g., Dan Feenberg, John Ricco"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 mb-1">Content</label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      className="w-full h-64 px-3 py-2 border border-secondary-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none font-mono text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => { setContent(doc.content || ''); setTitle(doc.title || ''); setRecipient(doc.recipient || ''); setEditing(false) }} className="px-4 py-2 border border-secondary-300 text-secondary-700 rounded-lg">
                      Cancel
                    </button>
                    <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700">
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-xl border border-secondary-200">
                  {doc.recipient && (
                    <div className="mb-4 text-sm text-secondary-600">
                      <strong>To:</strong> {doc.recipient}
                    </div>
                  )}
                  <div className="prose prose-sm max-w-none">
                    <Suspense fallback={<div className="whitespace-pre-wrap text-secondary-700 leading-relaxed">{content || 'No content yet'}</div>}>
                      <BasicMarkdown content={content} />
                    </Suspense>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
