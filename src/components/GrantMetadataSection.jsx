import { useState } from 'react'
import { cn } from '../utils/cn'

export default function GrantMetadataSection({ grant }) {
  const [expanded, setExpanded] = useState(false)

  const researchGov = grant.nsf_config || {}
  const metadata = grant.metadata || {}
  const contact = grant.contact || {}
  const project = grant.project || {}

  const hasExtendedData = grant.requested_start_date ||
    researchGov.directorate || researchGov.division || researchGov.requested_start_date ||
    grant.pi_name || grant.pi_email || contact.pi_name ||
    grant.repo_url || grant.solicitation_url

  if (!hasExtendedData) return null

  const formatDate = (dateStr) => {
    if (!dateStr) return null
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  const fields = [
    { label: 'Requested Start', value: formatDate(grant.requested_start_date || researchGov.requested_start_date), category: 'Timeline' },
    { label: 'Duration', value: researchGov.requested_duration_months ? `${researchGov.requested_duration_months} months` : null, category: 'Timeline' },
    { label: 'Directorate', value: researchGov.directorate, category: 'NSF' },
    { label: 'Division', value: researchGov.division, category: 'NSF' },
    { label: 'Program Announcement', value: researchGov.program_announcement, category: 'NSF' },
    { label: 'Proposal Type', value: researchGov.proposal_type, category: 'NSF' },
    { label: 'Organization', value: researchGov.organization_name || metadata.organization, category: 'Organization' },
    { label: 'UEI', value: researchGov.organization_uei, category: 'Organization' },
    { label: 'Fiscal Sponsor', value: grant.fiscal_sponsor || metadata.fiscal_sponsor, category: 'Organization' },
    { label: 'PI Name', value: grant.pi_name || researchGov.pi_name || contact.pi_name, category: 'Personnel' },
    { label: 'PI Email', value: grant.pi_email || researchGov.pi_email || contact.pi_email, category: 'Personnel' },
    { label: 'Co-PI', value: grant.co_pi_name || contact.co_pi_name, category: 'Personnel' },
  ].filter(f => f.value)

  const categories = [...new Set(fields.map(f => f.category))]

  return (
    <div className="mt-6 border-t border-secondary-100 pt-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm text-secondary-500 hover:text-secondary-700 transition-colors"
      >
        <svg
          className={cn("w-4 h-4 transition-transform", expanded && "rotate-180")}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
        <span className="font-medium">{expanded ? 'Hide' : 'Show'} Details</span>
        <span className="text-secondary-400">({fields.length} fields)</span>
      </button>

      {expanded && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(category => (
            <div key={category}>
              <h4 className="text-xs font-bold text-secondary-400 uppercase tracking-wider mb-3">{category}</h4>
              <div className="space-y-2">
                {fields.filter(f => f.category === category).map(field => (
                  <div key={field.label} className="flex justify-between items-start gap-2">
                    <span className="text-sm text-secondary-500">{field.label}</span>
                    <span className="text-sm font-medium text-secondary-900 text-right">{field.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
