import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FileText, ExternalLink, AlertTriangle, CheckCircle, Share2, Users, Archive, RotateCcw, Plus, Mail, Send, FileKey } from 'lucide-react'
import { cn } from '../utils/cn'
import { copyToClipboard } from '../utils/clipboard'
import { getGrant, getResponses, updateResponse, getInternalDocuments, createInternalDocument, updateInternalDocument, deleteInternalDocument, generateShareToken, getBibliography } from '../lib/supabase'
import ResponseCard from '../components/ResponseCard'
import InternalDocumentCard from '../components/InternalDocumentCard'
import SubmissionChecklist from '../components/SubmissionChecklist'
import PermissionsModal from '../components/PermissionsModal'
import GrantMetadataSection from '../components/GrantMetadataSection'
import BudgetForm from '../components/BudgetForm'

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
  const [showNewDocForm, setShowNewDocForm] = useState(false)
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
    const title = docType === 'letter_request' ? 'New Letter Request'
      : docType === 'email' ? 'New Email Draft'
      : docType === 'budget' ? 'Budget Notes'
      : 'New Document'
    await createInternalDocument({
      grant_id: grantId,
      doc_type: docType,
      title: title,
      content: '',
      status: 'draft'
    })
    const { data } = await getInternalDocuments(grantId)
    setInternalDocs(data || [])
    setShowNewDocForm(false)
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
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    )
  }

  if (!grant) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-secondary-400">
        <AlertTriangle size={48} className="mb-4 opacity-20" />
        <p className="text-lg font-medium">Grant not found</p>
      </div>
    )
  }

  return (
    <div className="animate-fade-in pb-20">
      <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 p-8 mb-8">
        <div className="flex flex-col lg:flex-row justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-secondary-900 mb-3 tracking-tight">{grant.name}</h1>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-semibold border border-primary-100">
                {grant.foundation}
              </span>
              {grant.program && (
                <>
                  <span className="text-secondary-300">&bull;</span>
                  <span className="text-secondary-600 font-medium">{grant.program}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex gap-3 self-start">
            {showArchived ? (
              <button
                onClick={() => {
                  onRestore(grantId)
                  navigate('/')
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-medium text-sm hover:bg-green-700 transition-all"
              >
                <RotateCcw size={16} /> Restore
              </button>
            ) : (
              <button
                onClick={() => {
                  if (window.confirm('Archive this grant? You can restore it later.')) {
                    onArchive(grantId, 'other')
                    navigate('/')
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary-100 text-secondary-700 rounded-lg font-medium text-sm hover:bg-secondary-200 transition-all"
              >
                <Archive size={16} /> Archive
              </button>
            )}
            <button
              onClick={() => setShowPermissions(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg font-medium text-sm hover:bg-purple-700 transition-all"
            >
              <Users size={16} /> Manage Access
            </button>
            <button
              onClick={handleShare}
              className={cn(
                "inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all",
                shareCopied
                  ? "bg-green-600 text-white"
                  : "bg-primary-600 text-white hover:bg-primary-700"
              )}
            >
              {shareCopied ? <CheckCircle size={16} /> : <Share2 size={16} />}
              {shareCopied ? 'Link Copied!' : shareUrl ? 'Copy Link' : 'Share'}
            </button>
            {grant.solicitation_url && (
              <a
                href={grant.solicitation_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-secondary-300 text-secondary-700 rounded-lg hover:bg-secondary-50 transition-all font-medium text-sm"
              >
                <FileText size={16} /> Solicitation
              </a>
            )}
            {grant.repo_url && (
              <a
                href={grant.repo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary-900 text-white rounded-lg hover:bg-secondary-800 transition-all font-medium text-sm"
              >
                <ExternalLink size={16} /> Repository
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-6 border-t border-secondary-100">
          <div>
            <div className="text-xs font-bold text-secondary-400 uppercase tracking-wider mb-1">Requested</div>
            <div className="text-xl font-bold text-secondary-900">${grant.amount_requested?.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs font-bold text-secondary-400 uppercase tracking-wider mb-1">Duration</div>
            <div className="text-xl font-bold text-secondary-900">{grant.duration_years} years</div>
          </div>
          <div>
            <div className="text-xs font-bold text-secondary-400 uppercase tracking-wider mb-1">Deadline</div>
            <div className="text-xl font-bold text-secondary-900">{grant.deadline}</div>
          </div>
          <div>
            <div className="text-xs font-bold text-secondary-400 uppercase tracking-wider mb-1">Status</div>
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${
                grant.status === 'submitted' || grant.status === 'completed' ? 'bg-green-500' :
                grant.status === 'active' ? 'bg-purple-500' :
                grant.status === 'draft' ? 'bg-secondary-400' :
                'bg-amber-500'
              }`}></span>
              <span className="text-xl font-bold text-secondary-900 capitalize">{grant.status?.replace('_', ' ')}</span>
            </div>
          </div>
        </div>

        <GrantMetadataSection grant={grant} />
      </div>

      <SubmissionChecklist grant={grant} responses={responses} />

      {responses.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl font-bold text-secondary-800 mb-6 flex items-center gap-2">
            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
              <FileText size={20} />
            </div>
            Application Responses
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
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
        </div>
      )}

      <div className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-secondary-800 flex items-center gap-2">
            <div className="p-2 bg-secondary-100 text-secondary-600 rounded-lg">
              <FileKey size={20} />
            </div>
            Internal Documents
            <span className="ml-2 text-xs font-normal text-secondary-400 bg-secondary-100 px-2 py-1 rounded">Private</span>
          </h2>
          <div className="relative">
            <button
              onClick={() => setShowNewDocForm(!showNewDocForm)}
              className="flex items-center gap-2 px-3 py-2 bg-secondary-100 text-secondary-700 rounded-lg hover:bg-secondary-200 transition-colors text-sm font-medium"
            >
              <Plus size={16} />
              Add Document
            </button>
            {showNewDocForm && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-secondary-200 py-2 z-20">
                <button
                  onClick={() => handleCreateInternalDoc('letter_request')}
                  className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-50 flex items-center gap-2"
                >
                  <Mail size={14} /> Letter Request
                </button>
                <button
                  onClick={() => handleCreateInternalDoc('email')}
                  className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-50 flex items-center gap-2"
                >
                  <Send size={14} /> Email Draft
                </button>
                <button
                  onClick={() => handleCreateInternalDoc('budget')}
                  className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-50 flex items-center gap-2"
                >
                  <FileText size={14} /> Budget Notes
                </button>
                <button
                  onClick={() => handleCreateInternalDoc('notes')}
                  className="w-full px-4 py-2 text-left text-sm text-secondary-700 hover:bg-secondary-50 flex items-center gap-2"
                >
                  <FileKey size={14} /> Other Notes
                </button>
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
          <div className="text-center py-12 bg-white border border-secondary-200 border-dashed rounded-xl">
            <FileKey size={32} className="mx-auto mb-3 text-secondary-300" />
            <p className="text-secondary-500">No internal documents yet</p>
            <p className="text-sm text-secondary-400 mt-1">Add letter requests, email drafts, or budget notes</p>
          </div>
        )}
      </div>

      <BudgetForm grantId={grantId} />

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
