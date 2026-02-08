import { useState } from 'react'
import { FileText, CheckCircle, Circle, X, Globe, FileKey, ExternalLink } from 'lucide-react'
import { cn } from '../utils/cn'

export default function SubmissionChecklist({ grant, responses }) {
  const [expanded, setExpanded] = useState(false)

  const narrativeSections = [
    { name: 'Project Summary', key: 'project_summary', required: true },
    { name: 'Project Description', key: 'project_description', required: true },
    { name: 'Budget Justification', key: 'budget_justification', required: true },
    { name: 'Data Management Plan', key: 'data_management_plan', required: true },
    { name: 'Facilities & Resources', key: 'facilities_resources', required: false },
    { name: 'Personnel & Organizations', key: 'personnel_organizations', required: false },
    { name: 'Delivery Metrics', key: 'delivery_metrics', required: false },
  ]

  const nsfToolSections = [
    { name: 'Bio Sketch (PI)', tool: 'SciENcv', url: 'https://sciencv.ncbi.nlm.nih.gov', required: true },
    { name: 'Bio Sketch (Co-PI)', tool: 'SciENcv', url: 'https://sciencv.ncbi.nlm.nih.gov', required: false },
    { name: 'Current & Pending Support', tool: 'Research.gov', url: 'https://research.gov', required: true },
    { name: 'Budget Form', tool: 'Research.gov', url: 'https://research.gov', required: true },
  ]

  const supplementary = [
    { name: 'Letters of Collaboration', required: false },
    { name: 'Postdoc Mentoring Plan', required: false },
  ]

  const hasContent = (key) => {
    const response = responses.find(r => r.key === key || r.title?.toLowerCase().includes(key.replace('_', ' ')))
    return response && response.content && response.content.trim().length > 100
  }

  const narrativeComplete = narrativeSections.filter(s => hasContent(s.key)).length
  const narrativeTotal = narrativeSections.length
  const progress = Math.round((narrativeComplete / narrativeTotal) * 100)

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-secondary-200 mb-8 overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-6 flex items-center justify-between hover:bg-secondary-50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <CheckCircle size={20} />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-secondary-900">Submission Checklist</h3>
            <p className="text-sm text-secondary-500">
              {narrativeComplete}/{narrativeTotal} narrative sections complete
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-32 h-2 bg-secondary-100 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                progress === 100 ? "bg-green-500" : progress > 50 ? "bg-blue-500" : "bg-amber-500"
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-medium text-secondary-600">{progress}%</span>
          <svg
            className={cn("w-5 h-5 text-secondary-400 transition-transform", expanded && "rotate-180")}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-secondary-100 p-6 bg-secondary-50/50">
          <div className="mb-6">
            <h4 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-3 flex items-center gap-2">
              <FileText size={14} />
              Narrative Documents
              <span className="font-normal text-secondary-500 normal-case">(GrantKit generates)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {narrativeSections.map((section) => {
                const complete = hasContent(section.key)
                return (
                  <div key={section.key} className="flex items-center gap-3 py-2">
                    {complete ? (
                      <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                    ) : section.required ? (
                      <X size={18} className="text-red-500 flex-shrink-0" />
                    ) : (
                      <Circle size={18} className="text-secondary-300 flex-shrink-0" />
                    )}
                    <span className={cn(
                      "text-sm",
                      complete ? "text-secondary-700" : section.required ? "text-red-700" : "text-secondary-500"
                    )}>
                      {section.name}
                      {section.required && !complete && <span className="text-red-500 ml-1">*</span>}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mb-6">
            <h4 className="text-sm font-bold text-blue-700 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Globe size={14} />
              Required Forms
              <span className="font-normal text-secondary-500 normal-case">(use NSF tools)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {nsfToolSections.map((section) => (
                <div key={section.name} className="flex items-center gap-3 py-2">
                  <Circle size={18} className="text-secondary-300 flex-shrink-0" />
                  <span className="text-sm text-secondary-600">
                    {section.name}
                    {section.required && <span className="text-red-500 ml-1">*</span>}
                  </span>
                  <a
                    href={section.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                  >
                    {section.tool} <ExternalLink size={10} />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-amber-700 uppercase tracking-wider mb-3 flex items-center gap-2">
              <FileKey size={14} />
              Supplementary
              <span className="font-normal text-secondary-500 normal-case">(if applicable)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {supplementary.map((section) => (
                <div key={section.name} className="flex items-center gap-3 py-2">
                  <Circle size={18} className="text-secondary-300 flex-shrink-0" />
                  <span className="text-sm text-secondary-500">{section.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
