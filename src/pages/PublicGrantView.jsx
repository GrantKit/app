import { lazy, Suspense, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getGrantByShareToken, getResponses } from '../lib/supabase'

const BasicMarkdown = lazy(() => import('../components/BasicMarkdown'))

function formatMoney(n) {
  if (n == null) return '—'
  return '$' + Number(n).toLocaleString()
}

function formatDeadline(d) {
  if (!d) return '—'
  try {
    const date = new Date(d)
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return d
  }
}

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
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <p className="marginnote">loading shared proposal…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <p className="eyebrow mb-3 text-accent">Not available</p>
          <h1 className="display text-[2rem] mb-4">{error}</h1>
          <a href="/" className="link">Go to GrantKit</a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Masthead */}
      <header className="border-b border-rule">
        <div className="container-page py-8 flex items-baseline justify-between">
          <a href="/" className="flex items-baseline gap-3">
            <span className="display text-2xl leading-none">GrantKit</span>
            <span className="marginnote hidden md:inline">shared proposal</span>
          </a>
          <span className="eyebrow">Read-only</span>
        </div>
      </header>

      <main className="container-reading py-12 md:py-16">
        {/* Title card */}
        <div className="mb-12 border-b border-rule pb-10">
          <p className="eyebrow mb-4">{grant.foundation}{grant.program ? ` · ${grant.program}` : ''}</p>
          <h1 className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.02] mb-6">
            {grant.name}
          </h1>
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-rule-soft pt-6">
            <Stat label="Requested" value={formatMoney(grant.amount_requested)} />
            <Stat label="Duration" value={grant.duration_years ? `${grant.duration_years} yrs` : '—'} />
            <Stat label="Deadline" value={formatDeadline(grant.deadline)} />
            <Stat label="Status" value={grant.status?.replace('_', ' ') || 'draft'} />
          </dl>
        </div>

        {/* Responses set as essay */}
        {responses.length > 0 ? (
          <div className="space-y-14">
            {responses.map((response, idx) => (
              <article key={response.id}>
                <div className="chapter-label mb-4">
                  <span className="chapter-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span>{response.key || 'Section'}</span>
                </div>
                <h2 className="text-[2rem] leading-[1.08] mb-5">{response.title}</h2>
                {response.question && (
                  <p className="pullquote mb-6 text-[1.125rem] max-w-[52ch]">
                    {response.question}
                  </p>
                )}
                <div className="prose-reading">
                  {response.content ? (
                    <Suspense
                      fallback={
                        <div className="whitespace-pre-wrap text-muted">
                          {response.content}
                        </div>
                      }
                    >
                      <BasicMarkdown content={response.content} />
                    </Suspense>
                  ) : (
                    <p className="italic text-muted">No content yet.</p>
                  )}
                </div>
                {(response.word_limit || response.char_limit) && (
                  <p className="mt-5 footnote">
                    {response.word_limit &&
                      `${response.content?.trim().split(/\s+/).filter(Boolean).length || 0} / ${response.word_limit} words`}
                    {response.char_limit &&
                      `${response.content?.length || 0} / ${response.char_limit} characters`}
                  </p>
                )}
                <hr className="rule mt-10" />
              </article>
            ))}
          </div>
        ) : (
          <p className="text-muted">No responses have been drafted yet.</p>
        )}
      </main>

      <footer className="container-page py-10 border-t border-rule">
        <p className="footnote text-center">
          Shared via <a className="link" href="/">GrantKit</a>. Read-only link.
          Built by <a className="link" href="https://policyengine.org">PolicyEngine</a>.
        </p>
      </footer>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div>
      <dt className="eyebrow mb-1">{label}</dt>
      <dd className="display text-[1.5rem] leading-none capitalize">{value}</dd>
    </div>
  )
}
