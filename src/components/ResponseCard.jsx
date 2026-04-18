import { lazy, Suspense, useState } from 'react'
import { FileText, AlertTriangle, CheckCircle, Circle, Copy, X, Edit3, Save, Code2 } from 'lucide-react'
import { renderCitations } from '../lib/citations'
import { cn } from '../utils/cn'
import { copyToClipboard } from '../utils/clipboard'
import { stripMarkdown } from '../utils/stripMarkdown'

const MarkdownWithCitations = lazy(() => import('./MarkdownWithCitations'))

export default function ResponseCard({ response, onUpdate, acceptsMarkdown = true, bibliography = [] }) {
  const [copiedMode, setCopiedMode] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState(response.content || '')

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length
  const charCount = content.length
  const wordPercentage = response.word_limit ? (wordCount / response.word_limit) * 100 : 0
  const charPercentage = response.char_limit ? (charCount / response.char_limit) * 100 : 0
  const overLimit = (response.word_limit && wordCount > response.word_limit) ||
                   (response.char_limit && charCount > response.char_limit)

  const getContentForCopy = (asPlainText) => {
    const withCitations = bibliography.length > 0 ? renderCitations(content, bibliography) : content
    return asPlainText ? stripMarkdown(withCitations) : withCitations
  }

  const doCopy = async (e, text, mode) => {
    e.stopPropagation()
    const success = await copyToClipboard(text)
    if (success) {
      setCopiedMode(mode)
      setTimeout(() => setCopiedMode(null), 2000)
    }
  }

  const handleCopyText = (e) => doCopy(e, getContentForCopy(true), 'text')
  const handleCopyMarkdown = (e) => doCopy(e, getContentForCopy(false), 'markdown')
  const handleCopy = (e) => doCopy(e, getContentForCopy(!acceptsMarkdown), acceptsMarkdown ? 'markdown' : 'text')

  const handleSave = async () => {
    await onUpdate(response.id, { content, status: overLimit ? 'over_limit' : wordCount > 0 ? 'draft' : 'empty' })
    setEditing(false)
  }

  const limitText = response.word_limit
    ? `${wordCount.toLocaleString()} of ${response.word_limit.toLocaleString()} words`
    : response.char_limit
      ? `${charCount.toLocaleString()} of ${response.char_limit.toLocaleString()} chars`
      : `${wordCount.toLocaleString()} words`

  const percentage = response.word_limit ? wordPercentage : response.char_limit ? charPercentage : 0

  const getProgressStyle = () => {
    if (percentage > 100) return 'progress-bar-fill-danger'
    if (percentage > 80) return 'progress-bar-fill-warning'
    return 'progress-bar-fill-electric'
  }

  const getStatusStyle = () => {
    if (overLimit) return 'badge-danger'
    if (wordCount === 0) return 'badge-warning'
    return 'badge-electric'
  }

  return (
    <>
      <div
        className={cn(
          "card p-6 hover-lift cursor-pointer group relative overflow-hidden transition-all duration-300",
          "border-l-4",
          overLimit ? "border-l-danger-500" :
          wordCount === 0 ? "border-l-warning-500" :
          "border-l-electric-500"
        )}
        onClick={() => setExpanded(true)}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-electric-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="relative">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-bold text-secondary-900 pr-10 leading-tight tracking-tight">{response.title}</h3>
            <button
              onClick={handleCopy}
              className={cn(
                "absolute top-0 right-0 p-2.5 rounded-xl transition-all duration-200",
                "opacity-0 group-hover:opacity-100 transform group-hover:translate-x-0 translate-x-2",
                copiedMode
                  ? "bg-success-500/10 text-success-600"
                  : "bg-midnight-100 text-midnight-500 hover:bg-midnight-200 hover:text-midnight-700"
              )}
              title={acceptsMarkdown ? "Copy as markdown" : "Copy as plain text"}
            >
              {copiedMode ? <CheckCircle size={16} /> : <Copy size={16} />}
            </button>
          </div>

          {response.question && (
            <p className="text-sm text-midnight-600 mb-4 leading-relaxed line-clamp-3">{response.question}</p>
          )}

          <div className="mb-4">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span className={cn(
                "font-mono",
                overLimit ? "text-danger-600 font-semibold" : "text-secondary-500"
              )}>{limitText}</span>
              {percentage > 0 && (
                <span className={cn(
                  "font-semibold",
                  percentage > 100 ? "text-danger-600" :
                  percentage > 80 ? "text-warning-600" :
                  "text-electric-600"
                )}>
                  {percentage.toFixed(0)}%
                </span>
              )}
            </div>
            {percentage > 0 && (
              <div className="progress-bar">
                <div
                  className={cn("progress-bar-fill", getProgressStyle())}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
            )}
          </div>

          <div className={cn("badge", getStatusStyle())}>
            {overLimit ? <AlertTriangle size={12} /> : wordCount === 0 ? <Circle size={12} /> : <Edit3 size={12} />}
            <span>{overLimit ? 'Over Limit' : wordCount === 0 ? 'Empty' : 'Draft'}</span>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="modal-backdrop" onClick={() => { setExpanded(false); setEditing(false) }}>
          <div className="modal-content w-full max-w-4xl max-h-[90vh] flex flex-col mx-4" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-midnight-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h2 className="text-xl font-bold text-secondary-900 tracking-tight">{response.title}</h2>
                <div className={cn("badge mt-2", getStatusStyle())}>
                  {overLimit ? <AlertTriangle size={12} /> : wordCount === 0 ? <Circle size={12} /> : <Edit3 size={12} />}
                  <span>{overLimit ? 'Over Limit' : wordCount === 0 ? 'Empty' : 'Draft'}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    className="btn btn-primary"
                  >
                    <Edit3 size={16} />
                    Edit
                  </button>
                )}
                <button
                  onClick={() => { setExpanded(false); setEditing(false) }}
                  className="p-2.5 rounded-xl text-midnight-400 hover:text-midnight-600 hover:bg-midnight-100 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar bg-midnight-50/50 flex-1">
              {response.question && (
                <div className="relative mb-6 p-5 rounded-xl overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-electric-500/10 to-transparent" />
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-electric-500" />
                  <div className="relative">
                    <h4 className="font-bold text-electric-700 mb-2 uppercase text-xs tracking-wider flex items-center gap-2">
                      <FileText size={12} />
                      Question
                    </h4>
                    <p className="text-midnight-700 leading-relaxed">{response.question}</p>
                  </div>
                </div>
              )}

              <div className="card p-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className={cn(
                        "font-mono",
                        overLimit ? "text-danger-600 font-semibold" : "text-secondary-600"
                      )}>{limitText}</span>
                      <span className={cn(
                        "font-semibold",
                        percentage > 100 ? "text-danger-600" :
                        percentage > 80 ? "text-warning-600" :
                        "text-electric-600"
                      )}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    {percentage > 0 && (
                      <div className="progress-bar">
                        <div
                          className={cn("progress-bar-fill", getProgressStyle())}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopyText}
                      className={cn(
                        "btn transition-all active:scale-95",
                        copiedMode === 'text' ? "btn-electric" : "btn-secondary"
                      )}
                      title="Copy as plain text (strips formatting)"
                    >
                      {copiedMode === 'text' ? <CheckCircle size={16} /> : <Copy size={16} />}
                      {copiedMode === 'text' ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      onClick={handleCopyMarkdown}
                      className={cn(
                        "btn transition-all active:scale-95",
                        copiedMode === 'markdown' ? "btn-electric" : "btn-primary"
                      )}
                      title="Copy with markdown formatting"
                    >
                      {copiedMode === 'markdown' ? <CheckCircle size={16} /> : <Code2 size={16} />}
                      {copiedMode === 'markdown' ? 'Copied!' : 'Copy MD'}
                    </button>
                  </div>
                </div>
                {!acceptsMarkdown && (
                  <p className="text-xs text-warning-600 mt-2 flex items-center gap-1">
                    <AlertTriangle size={12} />
                    This grant only accepts plain text. Use "Copy" for the submission portal.
                  </p>
                )}
              </div>

              {editing ? (
                <div className="space-y-4">
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="input h-96 resize-none font-mono text-sm"
                    placeholder="Enter your response..."
                    autoFocus
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => { setContent(response.content || ''); setEditing(false) }}
                      className="btn btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      className="btn btn-electric"
                    >
                      <Save size={16} />
                      Save Changes
                    </button>
                  </div>
                </div>
              ) : (
                <div className="card p-8">
                  <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-secondary-900 prose-p:text-secondary-700 prose-p:leading-relaxed prose-p:mb-4 prose-strong:text-secondary-800 prose-ul:text-secondary-700 prose-ol:text-secondary-700">
                    <Suspense fallback={<div className="whitespace-pre-wrap text-secondary-700 leading-relaxed">{content || 'No content yet. Click Edit to add your response.'}</div>}>
                      <MarkdownWithCitations content={content} bibliography={bibliography} />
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
