import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FileText, AlertTriangle } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { getGrantByShareToken, getResponses } from '../lib/supabase'

export default function PublicGrantView() {
  const { shareToken } = useParams()
  const [grant, setGrant] = useState(null)
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadGrant() {
      setLoading(true)
      const { data: grantData, error: grantError } = await getGrantByShareToken(shareToken)
      if (grantError || !grantData) {
        setError('Grant not found or link has expired')
        setLoading(false)
        return
      }
      const { data: responsesData } = await getResponses(grantData.id)
      setGrant(grantData)
      setResponses(responsesData || [])
      setLoading(false)
    }
    loadGrant()
  }, [shareToken])

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle size={48} className="mx-auto mb-4 text-amber-500" />
          <h1 className="text-xl font-bold text-secondary-900 mb-2">{error}</h1>
          <a href="/" className="text-primary-600 hover:underline">Go to GrantKit</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <header className="bg-white border-b border-secondary-200 py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="GrantKit" className="h-8 w-auto" />
            <span className="text-lg font-bold text-secondary-900">GrantKit</span>
            <span className="text-secondary-400">|</span>
            <span className="text-secondary-600">Shared Proposal</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 md:p-10">
        <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 p-8 mb-8">
          <h1 className="text-3xl font-bold text-secondary-900 mb-3">{grant.name}</h1>
          <div className="flex flex-wrap gap-2 items-center mb-6">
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
              <div className="text-xl font-bold text-secondary-900 capitalize">{grant.status?.replace('_', ' ')}</div>
            </div>
          </div>
        </div>

        {responses.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-bold text-secondary-800 mb-6 flex items-center gap-2">
              <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
                <FileText size={20} />
              </div>
              Application Responses
            </h2>
            <div className="space-y-6">
              {responses.map((response) => (
                <div key={response.id} className="bg-white rounded-xl border border-secondary-200 p-6">
                  <h3 className="text-lg font-bold text-secondary-900 mb-2">{response.title}</h3>
                  {response.question && (
                    <div className="bg-primary-50 border-l-4 border-primary-500 p-4 mb-4 rounded-r-lg">
                      <p className="text-primary-900 text-sm">{response.question}</p>
                    </div>
                  )}
                  <div className="markdown-content">
                    {response.content ? (
                      <ReactMarkdown>{response.content}</ReactMarkdown>
                    ) : (
                      <span className="italic text-secondary-400">No content yet</span>
                    )}
                  </div>
                  {(response.word_limit || response.char_limit) && (
                    <div className="mt-4 text-sm text-secondary-500">
                      {response.word_limit && `${response.content?.trim().split(/\s+/).filter(Boolean).length || 0} / ${response.word_limit} words`}
                      {response.char_limit && `${response.content?.length || 0} / ${response.char_limit} characters`}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
