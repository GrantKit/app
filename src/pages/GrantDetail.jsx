import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { copyToClipboard } from '../utils/clipboard'
import {
  getGrant,
  getResponses,
  updateResponse,
  getInternalDocuments,
  createInternalDocument,
  updateInternalDocument,
  deleteInternalDocument,
  generateShareToken,
  getBibliography,
} from '../lib/supabase'
import ResponseCard from '../components/ResponseCard'
import InternalDocumentCard from '../components/InternalDocumentCard'
import SubmissionChecklist from '../components/SubmissionChecklist'
import PermissionsModal from '../components/PermissionsModal'
import GrantMetadataSection from '../components/GrantMetadataSection'
import BudgetForm from '../components/BudgetForm'

function formatMoney(n) {
  if (n == null) return '—'
  return '$' + Number(n).toLocaleString()
}

function formatDeadline(deadline) {
  if (!deadline) return '—'
  try {
    const d = new Date(deadline)
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return deadline
  }
}

const STATUS_TONE = {
  submitted: 'badge-ok',
  completed: 'badge-ok',
  active: 'badge-accent',
  draft: 'badge',
}

export default function GrantDetail({ onArchive, onRestore, showArchived }) {
  const { grantId } = useParams()
  const navigate = useNavigate()
  const [grant, setGrant] = useState(null)
  const [responses, setResponses] = useState([])
  const [internalDocs, setInternalDocs] = useState([])
  const [bibliography, setBibliography] = useState([])
  const [loading, setLoading] = useState(true)
  const [shareUrl, setShareUrl] = useState(null)
  const [shareCopied, setShareCopied] = useState(false)
  const [showNewDocMenu, setShowNewDocMenu] = useState(false)
  const [showPermissions, setShowPermissions] = useState(false)

  useEffect(() => {
    async function loadGrant() {
      setLoading(true)
      const { data: grantData } = await getGrant(grantId)
      const { data: responsesData } = await getResponses(grantId)
      const { data: docsData } = await getInternalDocuments(grantId)
      const { data: bibData } = await getBibliography(grantId)
      setGrant(grantData)
      setResponses(responsesData || [])
      setInternalDocs(docsData || [])
      setBibliography(bibData || [])
      if (grantData?.share_token) {
        setShareUrl(`${window.location.origin}/share/${grantData.share_token}`)
      }
      setLoading(false)
    }
    loadGrant()
  }, [grantId])

  const handleResponseUpdate = async (responseId, updates) => {
    await updateResponse(responseId, updates)
    const { data } = await getResponses(grantId)
    setResponses(data || [])
  }

  const handleInternalDocUpdate = async (docId, updates) => {
    await updateInternalDocument(docId, updates)
    const { data } = await getInternalDocuments(grantId)
    setInternalDocs(data || [])
  }

  const handleInternalDocDelete = async (docId) => {
    if (window.confirm('Delete this document?')) {
      await deleteInternalDocument(docId)
      const { data } = await getInternalDocuments(grantId)
      setInternalDocs(data || [])
    }
  }

  const handleCreateInternalDoc = async (docType) => {
    const title = docType === 'letter_request' ? 'New letter request'
      : docType === 'email' ? 'New email draft'
      : docType === 'budget' ? 'Budget notes'
      : 'New document'
    await createInternalDocument({
      grant_id: grantId,
      doc_type: docType,
      title,
      content: '',
      status: 'draft',
    })
    const { data } = await getInternalDocuments(grantId)
    setInternalDocs(data || [])
    setShowNewDocMenu(false)
  }

  const handleShare = async () => {
    if (shareUrl) {
      await copyToClipboard(shareUrl)
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 2000)
    } else {
      const { error, token } = await generateShareToken(grantId)
      if (!error && token) {
        const url = `${window.location.origin}/share/${token}`
        setShareUrl(url)
        await copyToClipboard(url)
        setShareCopied(true)
        setTimeout(() => setShareCopied(false), 2000)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="marginnote">loading grant…</p>
      </div>
    )
  }

  if (!grant) {
    return (
      <div className="container-reading py-24 text-center">
        <p className="eyebrow mb-4">Not found</p>
        <h2 className="display text-[2rem] mb-3">No grant at that path.</h2>
        <p className="text-muted">
          It may have been archived or removed. Pick another from the sidebar.
        </p>
      </div>
    )
  }

  return (
    <div className="reveal pb-20">
      {/* Masthead */}
      <header className="mb-10 border-b border-rule pb-10">
        <div className="chapter-label mb-6">
          <span>Grant</span>
          <span className="font-mono text-faint">{grantId}</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="flex-1">
            <h1 className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.02] mb-4">
              {grant.name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
              <span className="badge">{grant.foundation}</span>
              {grant.program && <span className="text-muted">· {grant.program}</span>}
              <span className={`badge ${STATUS_TONE[grant.status] || 'badge'}`}>
                {grant.status?.replace('_', ' ') || 'draft'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => setShowPermissions(true)} className="btn">
              Access
            </button>
            <button onClick={handleShare} className={`btn ${shareCopied ? 'btn-primary' : ''}`}>
              {shareCopied ? '✓ Copied' : shareUrl ? 'Copy link' : 'Share'}
            </button>
            {grant.solicitation_url && (
              <a href={grant.solicitation_url} target="_blank" rel="noreferrer" className="btn">
                Solicitation ↗
              </a>
            )}
            {grant.repo_url && (
              <a href={grant.repo_url} target="_blank" rel="noreferrer" className="btn">
                Repo ↗
              </a>
            )}
            {showArchived ? (
              <button
                onClick={() => {
                  onRestore(grantId)
                  navigate('/')
                }}
                className="btn"
              >
                Restore
              </button>
            ) : (
              <button
                onClick={() => {
                  if (window.confirm('Archive this grant? You can restore it later.')) {
                    onArchive(grantId, 'other')
                    navigate('/')
                  }
                }}
                className="btn btn-ghost"
              >
                Archive
              </button>
            )}
          </div>
        </div>

        {/* Stats strip */}
        <dl className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-rule pt-6">
          <Stat label="Requested" value={formatMoney(grant.amount_requested)} />
          <Stat label="Duration" value={grant.duration_years ? `${grant.duration_years} yrs` : '—'} />
          <Stat label="Deadline" value={formatDeadline(grant.deadline)} />
          <Stat label="Responses" value={`${responses.length}`} />
        </dl>

        <GrantMetadataSection grant={grant} />
      </header>

      <SubmissionChecklist grant={grant} responses={responses} />

      {/* Responses */}
      {responses.length > 0 && (
        <section className="mt-14">
          <div className="chapter-label mb-6">
            <span>Responses</span>
            <span className="font-mono text-faint">{responses.length} sections</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {responses.map((response) => (
              <ResponseCard
                key={response.id}
                response={response}
                onUpdate={handleResponseUpdate}
                acceptsMarkdown={grant.accepts_markdown !== false}
                bibliography={bibliography}
              />
            ))}
          </div>
        </section>
      )}

      {/* Internal documents */}
      <section className="mt-14">
        <div className="flex items-center justify-between mb-6">
          <div className="chapter-label">
            <span>Internal documents</span>
            <span className="badge">Private</span>
          </div>
          <div className="relative">
            <button onClick={() => setShowNewDocMenu(!showNewDocMenu)} className="btn">
              + Add
            </button>
            {showNewDocMenu && (
              <div className="absolute right-0 mt-2 w-56 card z-20">
                {[
                  ['letter_request', 'Letter request'],
                  ['email', 'Email draft'],
                  ['budget', 'Budget notes'],
                  ['notes', 'Other notes'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => handleCreateInternalDoc(key)}
                    className="w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-warm border-b border-rule-soft last:border-b-0"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {internalDocs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {internalDocs.map((doc) => (
              <InternalDocumentCard
                key={doc.id}
                doc={doc}
                onUpdate={handleInternalDocUpdate}
                onDelete={handleInternalDocDelete}
              />
            ))}
          </div>
        ) : (
          <div className="card-inset p-10 text-center">
            <p className="eyebrow mb-2">Empty</p>
            <p className="text-muted text-sm">
              Letter requests, email drafts, and budget notes you don't want
              on the public grant go here.
            </p>
          </div>
        )}
      </section>

      <section className="mt-14">
        <BudgetForm grantId={grantId} />
      </section>

      <PermissionsModal
        grantId={grantId}
        grant={grant}
        isOpen={showPermissions}
        onClose={() => setShowPermissions(false)}
        onGrantUpdate={async () => {
          const { data } = await getGrant(grantId)
          if (data) {
            setGrant(data)
            if (data.share_token) {
              setShareUrl(`${window.location.origin}/share/${data.share_token}`)
            }
          }
        }}
      />
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="eyebrow mb-1">{label}</dt>
      <dd className="display text-[1.75rem] leading-none">{value}</dd>
    </div>
  )
}
